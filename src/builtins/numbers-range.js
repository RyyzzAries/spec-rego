// L040-numbers-range: numbers.range, numbers.range_step. Its row is in DESIGN.md "Leaves".
//
// OPA's numbers.range answers every integer from the first bound to the second, inclusive, stepping towards
// it. numbers.range_step takes the step's size explicitly; the direction still follows the bounds, and the
// step must be a positive integer.

import { num, toBigInt } from '../core/number.js';
import { builtinError, operandError, operandOf } from '../core/operands.js';
import { defineBuiltin } from '../core/registry.js';
import { arrayOf } from '../core/value.js';

function integer(name, pos, value) {
  operandOf(name, pos, value, 'number');
  const result = toBigInt(value);
  if (result === null) throw operandError(name, pos, 'must be integer number but got floating-point number');
  return result;
}

function range(from, to, step) {
  const values = [];
  if (from <= to) for (let value = from; value <= to; value += step) values.push(num(value));
  else for (let value = from; value >= to; value -= step) values.push(num(value));
  return arrayOf(values);
}

defineBuiltin('numbers.range', {
  fn: ([from, to]) => range(integer('numbers.range', 1, from), integer('numbers.range', 2, to), 1n),
});

defineBuiltin('numbers.range_step', {
  fn: ([from, to, step]) => {
    const start = integer('numbers.range_step', 1, from);
    const stop = integer('numbers.range_step', 2, to);
    const size = integer('numbers.range_step', 3, step);
    if (size <= 0n) throw builtinError('numbers.range_step', 'step must be a positive integer');
    return range(start, stop, size);
  },
});
