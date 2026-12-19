// L055-concat-split: concat, split, strings.split_n. Its row is in DESIGN.md "Leaves".
//
// OPA's concat joins an array's or a set's strings with a delimiter. split divides a string at every
// occurrence of a delimiter; strings.split_n keeps at most the first n pieces, or the last |n| pieces when
// n is negative.

import { toBigInt } from '../core/number.js';
import { operandElementError, operandError, operandOf } from '../core/operands.js';
import { defineBuiltin } from '../core/registry.js';
import { arrayOf, isArray, isString } from '../core/value.js';

function pieces(text, delimiter) {
  if (delimiter !== '') return text.split(delimiter);
  return [...text];
}

defineBuiltin('concat', {
  fn: ([delimiter, value]) => {
    operandOf('concat', 1, delimiter, 'string');
    operandOf('concat', 2, value, 'array', 'set');
    const items = isArray(value) ? value : value.values();
    for (const item of items) {
      if (!isString(item)) throw operandElementError('concat', 2, value, item, 'string');
    }
    return items.join(delimiter);
  },
});

defineBuiltin('split', {
  fn: ([text, delimiter]) => {
    operandOf('split', 1, text, 'string');
    operandOf('split', 2, delimiter, 'string');
    return arrayOf(pieces(text, delimiter));
  },
});

defineBuiltin('strings.split_n', {
  fn: ([text, delimiter, count]) => {
    operandOf('strings.split_n', 1, text, 'string');
    operandOf('strings.split_n', 2, delimiter, 'string');
    operandOf('strings.split_n', 3, count, 'number');
    const n = toBigInt(count);
    if (n === null) throw operandError('strings.split_n', 3, 'must be integer number but got floating-point number');
    const all = pieces(text, delimiter);
    if (n === 0n) return arrayOf([]);
    if (n > 0n) return arrayOf(all.slice(0, Number(n)));
    return arrayOf(all.slice(Math.max(0, all.length + Number(n))));
  },
});
