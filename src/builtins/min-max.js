// L045-min-max: max, min over arrays and sets. Its row is in DESIGN.md "Leaves".
//
// OPA's max and min answer the greatest and least element of an array or a set in OPA's total order of
// values, and are undefined for an empty array or set.

import { operandOf } from '../core/operands.js';
import { defineBuiltin } from '../core/registry.js';
import { compare, isArray } from '../core/value.js';

function extreme(name, value, sign) {
  operandOf(name, 1, value, 'array', 'set');
  const items = isArray(value) ? value : value.values();
  if (items.length === 0) return undefined;
  return items.reduce((best, item) => (sign * compare(item, best) > 0 ? item : best));
}

defineBuiltin('max', { fn: ([value]) => extreme('max', value, 1) });
defineBuiltin('min', { fn: ([value]) => extreme('min', value, -1) });
