// L048-array-reverse-flatten: array.reverse, array.flatten. Its row is in DESIGN.md "Leaves".
//
// OPA's array.reverse answers the elements in reverse order. array.flatten splices each element that is itself
// an array into the result, one level deep, and keeps every other element as it is.

import { operandOf } from '../core/operands.js';
import { defineBuiltin } from '../core/registry.js';
import { arrayOf } from '../core/value.js';

defineBuiltin('array.reverse', {
  fn: ([value]) => arrayOf([...operandOf('array.reverse', 1, value, 'array')].reverse()),
});

defineBuiltin('array.flatten', {
  fn: ([value]) => {
    const items = operandOf('array.flatten', 1, value, 'array');
    return arrayOf(items.flatMap((item) => (Array.isArray(item) ? item : [item])));
  },
});
