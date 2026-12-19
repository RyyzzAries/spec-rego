// L069-graph: graph.reachable, graph.reachable_paths. Its row is in DESIGN.md "Leaves".
//
// OPA's graph.reachable answers the set of nodes reachable from the initial nodes that the graph holds,
// following each node's set or array of neighbours. graph.reachable_paths answers every path from an
// initial node to a node with no outgoing edge, never revisiting a node.

import { operandOf } from '../core/operands.js';
import { defineBuiltin } from '../core/registry.js';
import { arrayOf, isArray, isSet, keyOf, setOf } from '../core/value.js';

function graphOf(name, graph, initial) {
  operandOf(name, 1, graph, 'object');
  operandOf(name, 2, initial, 'set', 'array');
  const neighbours = new Map();
  for (const [node, edges] of graph.entries()) {
    if (edges === null) neighbours.set(keyOf(node), []);
    else if (isSet(edges)) neighbours.set(keyOf(node), edges.values());
    else if (isArray(edges)) neighbours.set(keyOf(node), edges);
    else operandOf(name, 1, edges, 'set', 'array');
  }
  const starts = (isArray(initial) ? initial : initial.values())
    .filter((node) => neighbours.has(keyOf(node)));
  return { neighbours, starts };
}

defineBuiltin('graph.reachable', {
  fn: ([graph, initial]) => {
    const { neighbours, starts } = graphOf('graph.reachable', graph, initial);
    const seen = new Map();
    const queue = [...starts];
    while (queue.length > 0) {
      const node = queue.shift();
      if (seen.has(keyOf(node))) continue;
      seen.set(keyOf(node), node);
      queue.push(...(neighbours.get(keyOf(node)) ?? []));
    }
    return setOf(seen.values());
  },
});

defineBuiltin('graph.reachable_paths', {
  fn: ([graph, initial]) => {
    const { neighbours, starts } = graphOf('graph.reachable_paths', graph, initial);
    const paths = [];
    const visit = (node, path, seen) => {
      const edges = (neighbours.get(keyOf(node)) ?? []).filter((next) => !seen.has(keyOf(next)));
      if (edges.length === 0) {
        paths.push(arrayOf(path));
        return;
      }
      for (const next of edges) visit(next, [...path, next], new Set([...seen, keyOf(next)]));
    };
    for (const start of starts) visit(start, [start], new Set([keyOf(start)]));
    return setOf(paths);
  },
});
