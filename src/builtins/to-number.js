// L041-to-number: to_number, format_int. Its row is in DESIGN.md "Leaves".
//
// OPA's to_number answers a number as itself, true as 1, false and null as 0, and a string parsed as a JSON
// number; anything else is refused. format_int writes an integer's magnitude in base 2, 8, 10 or 16,
// with its sign, truncating a fraction towards zero.

import { num, decimalOf } from '../core/number.js';
import { builtinError, operandError, operandOf } from '../core/operands.js';
import { defineBuiltin } from '../core/registry.js';
import { isBoolean, isNumber, isString } from '../core/value.js';

const NUMBER_TEXT = /^-?(0|[1-9][0-9]*)(\.[0-9]+)?([eE][+-]?[0-9]+)?$/;

defineBuiltin('to_number', {
  fn: ([value]) => {
    if (isNumber(value)) return value;
    if (isBoolean(value)) return num(value ? 1 : 0);
    if (value === null) return num(0);
    if (isString(value)) {
      if (/^[+-]?(nan|inf(inity)?)$/i.test(value)) {
        throw operandError('to_number', 1, 'must be a number, boolean, null or numeric string');
      }
      if (!NUMBER_TEXT.test(value)) {
        throw builtinError('to_number', `strconv.ParseFloat: parsing "${value}": invalid syntax`);
      }
      return num(value);
    }
    throw operandError('to_number', 1, 'must be a number, boolean, null or numeric string');
  },
});

defineBuiltin('format_int', {
  fn: ([value, base]) => {
    operandOf('format_int', 1, value, 'number');
    operandOf('format_int', 2, base, 'number');
    const radix = Number(base.text);
    if (![2, 8, 10, 16].includes(radix)) {
      throw operandError('format_int', 2, 'must be one of {2, 8, 10, 16}');
    }
    const { sign, digits, exp } = decimalOf(value);
    const shift = exp - BigInt(digits.length);
    const magnitude = digits === '' ? 0n : shift >= 0n
      ? BigInt(digits) * 10n ** shift
      : BigInt(digits) / 10n ** -shift;
    return (sign < 0 && magnitude !== 0n ? '-' : '') + magnitude.toString(radix);
  },
});
