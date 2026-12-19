// L033-recursion: Recursion compile stage (DESIGN.md "Compile stages"): rules and functions that
// depend on themselves, directly or through a cycle of other rules, are refused with
// `rego_recursion_error`, as OPA v1.23.0's CheckRecursion refuses them. A dependency is a
// `data.…` ref that may read a rule set (a variable segment may match it: "may be recursive")
// or a call of a user function. Every cycle is reported, in module file-name order.

import { compileErrors, CODES } from '../core/errors.js';
import { defineStage } from '../core/registry.js';
import { refPathText } from '../core/text.js';
import { compareStrings, isNumber, keyOf } from '../core/value.js';
import { treeNodeAt } from './modules.js';

const isNode = (v) => v !== null && typeof v === 'object' && typeof v.kind === 'string';

function orderedModules(modules) {
  return modules
    .map((mod, index) => ({ mod, file: `module-${index}.rego` }))
    .sort((a, b) => compareStrings(a.file, b.file))
    .map((entry) => entry.mod);
}

function groundPrefix(ref) {
  const out = [ref.head.name];
  for (const seg of ref.path) {
    if (seg.kind !== 'Scalar') break;
    out.push(seg.value);
  }
  return out;
}

function ruleSetsInOrder(ordered, tree) {
  const sets = [];
  const seen = new Set();
  for (const mod of ordered) {
    const pkg = mod.package.path.map((s) => s.value);
    for (const rule of mod.rules) {
      const node = treeNodeAt(tree, [...pkg, ...groundPrefix(rule.ref)]);
      if (node?.rules && !seen.has(node)) {
        seen.add(node);
        sets.push({ node, path: node.path, edges: [] });
      }
    }
  }
  return sets;
}

function segKey(v) {
  return isNumber(v) ? `n:${v.text}` : keyOf(v);
}

function segText(v) {
  return isNumber(v) ? v.text : JSON.stringify(v);
}

function addEdge(edges, to, may, explain) {
  const existing = edges.find((e) => e.to === to);
  if (existing === undefined) edges.push({ to, may, explain });
  else if (existing.may && !may) {
    existing.may = false;
    existing.explain = '';
  }
}

function addRefEdges(ref, sets, edges) {
  for (const set of sets) {
    const target = set.path;
    const n = Math.min(ref.path.length, target.length);
    let may = false;
    let matches = true;
    const bindings = [];
    for (let i = 0; i < n; i += 1) {
      const seg = ref.path[i];
      if (seg.kind === 'Scalar') {
        if (segKey(seg.value) !== segKey(target[i])) {
          matches = false;
          break;
        }
      } else {
        may = true;
        if (seg.kind === 'Var') bindings.push(`${seg.name} is ${segText(target[i])}`);
      }
    }
    if (!matches) continue;
    const explain = may && bindings.length > 0
      ? ` (${ref.text} refers to ${refPathText(target)} if ${bindings.join(' and ')})`
      : '';
    addEdge(edges, set.node, may, explain);
  }
}

function walkRule(value, visit) {
  if (Array.isArray(value)) {
    for (const item of value) walkRule(item, visit);
    return;
  }
  if (!isNode(value)) {
    if (value !== null && typeof value === 'object' && isNode(value.target) && value.value !== undefined) {
      walkRule(value.value, visit);
    }
    return;
  }
  visit(value);
  for (const field of Object.keys(value)) {
    if (field === 'target' && value.kind === 'Call') continue;
    if (field === 'module' || field === 'text') continue;
    walkRule(value[field], visit);
  }
}

function collectEdges(rule, sets, byPath, edges) {
  walkRule(rule, (node) => {
    if (node.kind === 'Ref' && node.head.kind === 'Var' && node.head.name === 'data') {
      addRefEdges(node, sets, edges);
    } else if (node.kind === 'Call' && node.target?.kind === 'function') {
      const set = byPath.get(node.target.path.map(segKey).join('\u0000'));
      if (set !== undefined) addEdge(edges, set.node, false, '');
    }
  });
}

function findCycle(start, edgesOf) {
  const path = [start];
  const via = [];
  const onPath = new Set([start]);
  const safe = new Set();
  const frames = [{ node: start, idx: 0 }];
  while (frames.length > 0) {
    const frame = frames[frames.length - 1];
    const edges = edgesOf.get(frame.node) ?? [];
    if (frame.idx >= edges.length) {
      frames.pop();
      safe.add(frame.node);
      if (frame.node !== start) {
        path.pop();
        via.pop();
        onPath.delete(frame.node);
      }
      continue;
    }
    const edge = edges[frame.idx];
    frame.idx += 1;
    if (edge.to === start) return { cycle: [...path, start], edges: [...via, edge] };
    if (onPath.has(edge.to) || safe.has(edge.to)) continue;
    path.push(edge.to);
    via.push(edge);
    onPath.add(edge.to);
    frames.push({ node: edge.to, idx: 0 });
  }
  return null;
}

export function checkRecursion(program) {
  if (program.tree === null || program.tree === undefined) return;
  const ordered = orderedModules(program.modules);
  const sets = ruleSetsInOrder(ordered, program.tree);
  const byNode = new Map(sets.map((s) => [s.node, s]));
  const byPath = new Map(sets.map((s) => [s.path.map(segKey).join('\u0000'), s]));
  const edgesOf = new Map(sets.map((s) => [s.node, s.edges]));
  for (const mod of ordered) {
    const pkg = mod.package.path.map((s) => s.value);
    for (const rule of mod.rules) {
      const node = treeNodeAt(program.tree, [...pkg, ...groundPrefix(rule.ref)]);
      const set = node === undefined ? undefined : byNode.get(node);
      if (set !== undefined) collectEdges(rule, sets, byPath, set.edges);
    }
  }
  const errors = [];
  for (const set of sets) {
    const found = findCycle(set.node, edgesOf);
    if (found === null) continue;
    const mayEdge = found.edges.find((e) => e.may);
    const kind = mayEdge === undefined ? 'is recursive' : 'may be recursive';
    const chain = found.cycle.map((n) => refPathText(byNode.get(n).path)).join(' -> ');
    errors.push({
      code: CODES.recursion,
      message: `rule ${refPathText(set.path)} ${kind}: ${chain}${mayEdge?.explain ?? ''}`,
    });
  }
  if (errors.length > 0) throw compileErrors(errors);
}

defineStage('recursion', checkRecursion);
