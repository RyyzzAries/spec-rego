// L046-sort: sort. Its row is in DESIGN.md "Leaves".
//
// OPA's sort answers an array's or a set's elements as an array in OPA's total order of values.

import { operandOf } from '../core/operands.js';
import { defineBuiltin } from '../core/registry.js';
import { arrayOf, compare, isArray } from '../core/value.js';

defineBuiltin('sort', {
  fn: ([value]) => {
    operandOf('sort', 1, value, 'array', 'set');
    return arrayOf([...(isArray(value) ? value : value.values())].sort(compare));
  },
});
