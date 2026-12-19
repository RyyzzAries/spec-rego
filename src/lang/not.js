// L021-not: Negation: `not expr`, undefined as true (DESIGN.md "Leaves"). The literal holds, once and binding
// nothing of its own, exactly when the expression after `not` has no solution under the bindings around it: a
// `false` value and an undefined one alike make it hold. What OPA's compiler takes out of a negated expression
// before the negation runs, and the keyword-import reading that evaluates all of it inside, are the shared
// core's (core/negation.js, imported here so this leaf stands on its own); it stands in front of the evaluator
// below for a negated `Expr`. A `not { … }` or `not (…)` in a module that imports the keyword
// (`future.keywords.not`, all of `future.keywords`, `rego.v2`) is an explicit body or a group, read by the
// logic leaf through the `logic` table's `not` entry when that leaf is present; without the import, `{` and `(`
// start a plain negated term, a set or a parenthesised expression.

import { evalLiteral } from '../core/eval.js';
import '../core/negation.js';
import { defineNode, defineSyntax, syntaxOf } from '../core/registry.js';
import { ASSIGN, UNIFY } from '../core/syntax.js';
import { makeBuiltinRef, tryCommaIn } from '../parser/expr.js';

function bodyEnabled(p) {
  const toks = p.tokens ?? [];
  for (let i = 0; i + 1 < toks.length; i++) {
    if (toks[i].type !== 'keyword' || toks[i].value !== 'import') continue;
    const parts = [];
    for (let j = i + 1; toks[j]?.type === 'ident' || toks[j]?.type === 'keyword'; j += 2) {
      parts.push(toks[j].value);
      if (toks[j + 1]?.value !== '.') break;
    }
    const path = parts.join('.');
    if (path === 'rego.v2' || path === 'future.keywords' || path === 'future.keywords.not') return true;
  }
  return false;
}

function parseNot(p, token) {
  if (p.peek() === token) p.next();
  if ((p.at('{') || p.at('(')) && bodyEnabled(p)) {
    const logicNot = syntaxOf('logic', 'not');
    if (logicNot !== undefined) return logicNot(p, null, token);
  }
  let term = tryCommaIn(p, p.parseTerm(0));
  if (p.at('=') || p.at(':=')) {
    const op = p.next();
    const fn = makeBuiltinRef(op.value === ':=' ? ASSIGN : UNIFY);
    term = { kind: 'Call', text: p.text(token), fn, args: [term, p.parseTerm(0)], target: null, infix: op.value };
  }
  return { kind: 'Expr', text: p.text(token), term, negated: true, with: [] };
}

function* evalNot(literal, env) {
  const inner = { ...literal, negated: false };
  const solutions = evalLiteral(inner, env)[Symbol.iterator]();
  const found = !solutions.next().done;
  solutions.return?.();
  if (!found) yield env;
}

defineSyntax('literal', 'not', parseNot);
defineNode('Not', evalNot);
