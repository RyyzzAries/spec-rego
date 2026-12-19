// L044-sum-product: sum, product. Its row is in DESIGN.md "Leaves".
//
// OPA's sum and product fold addition and multiplication over an array's or a set's numbers, in the order
// they iterate, starting from 0 and 1.

import { num } from '../core/number.js';
import { operandElementError, operandOf } from '../core/operands.js';
import { defineBuiltin } from '../core/registry.js';
import { isArray, isNumber } from '../core/value.js';
import { add, multiply } from './arith.js';

function fold(name, value, start, op) {
  operandOf(name, 1, value, 'array', 'set');
  const items = isArray(value) ? value : value.values();
  let result = num(start);
  for (const item of items) {
    if (!isNumber(item)) throw operandElementError(name, 1, value, item, 'number');
    result = op(result, item);
  }
  return result;
}

defineBuiltin('sum', { fn: ([value]) => fold('sum', value, 0, add) });
defineBuiltin('product', { fn: ([value]) => fold('product', value, 1, multiply) });
