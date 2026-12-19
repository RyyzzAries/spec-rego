// L047-array-concat-slice: array.concat, array.slice. Its row is in DESIGN.md "Leaves".
//
// OPA's array.concat joins two arrays. array.slice answers the elements from the start index up to, but not
// including, the stop index, with both indices clamped into the array's bounds.

import { toBigInt } from '../core/number.js';
import { builtinError, operandOf } from '../core/operands.js';
import { defineBuiltin } from '../core/registry.js';
import { arrayOf } from '../core/value.js';

function indexOf(name, pos, value, length) {
  operandOf(name, pos, value, 'number');
  const index = toBigInt(value);
  if (index === null) throw builtinError(name, `operand ${pos} must be int`);
  if (index < 0n) return 0;
  if (index > BigInt(length)) return length;
  return Number(index);
}

defineBuiltin('array.concat', {
  fn: ([left, right]) => arrayOf([
    ...operandOf('array.concat', 1, left, 'array'),
    ...operandOf('array.concat', 2, right, 'array'),
  ]),
});

defineBuiltin('array.slice', {
  fn: ([value, start, stop]) => {
    const items = operandOf('array.slice', 1, value, 'array');
    const from = indexOf('array.slice', 2, start, items.length);
    const to = indexOf('array.slice', 3, stop, items.length);
    return arrayOf(items.slice(from, Math.max(from, to)));
  },
});
