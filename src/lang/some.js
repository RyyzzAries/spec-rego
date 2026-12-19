// L022-some: `some x` and `some x, y, z` (DESIGN.md "Leaves"): the named variables are
// declared locals of the body, shadowing any outer variable of the same name; the locals
// stage (L012-assign) renames them apart and the declarations stage (L032) reports a
// variable declared twice. The literal itself always holds and binds nothing: the
// declared variables take their values from the rest of the body, by unification or
// iteration, exactly as undeclared ones would, only in their own scope.
//
// `some` also opens `some x in xs` / `some k, v in xs`, which is L024's: this entry
// reads the first term, and the second when a comma follows, tighter than `in` itself
// (a key or value there may be a pattern, not only a variable), and hands over to the
// `some in` entry when `in` follows, standing before it. Only when no `in` follows is
// it a declaration, and then every name read must be a variable.

import { intercept } from '../core/eval.js';
import { defineNode, defineSyntax, syntaxOf } from '../core/registry.js';

const POWER = 11;

const negated = (p, token) => p.tokens[p.tokens.indexOf(token) - 1]?.value === 'not';

function parseSome(p, token) {
  if (negated(p, token)) p.fail('unexpected some keyword');
  const vars = [p.parseTerm(POWER)];
  if (p.accept(',')) vars.push(p.parseTerm(POWER));
  if (p.at('in')) {
    return syntaxOf('literal', 'some in')(p, token, vars);
  }
  while (p.accept(',')) vars.push(p.parseTerm(POWER));
  if (p.at('in')) p.fail('expected `some x[, y] in xs` or `some x[, y, ...]` declaration');
  for (const v of vars) {
    if (v.kind !== 'Var') p.fail('expected variable');
  }
  return { kind: 'Some', text: p.text(token), vars, negated: false, with: [] };
}

function* evalSome(literal, env) {
  yield env;
}

defineSyntax('literal', 'some', parseSome);
defineNode('Some', evalSome);

intercept('literal', 'Some', (literal, env) => evalSome(literal, env));
