// L039-rounding: abs, ceil, floor, round. Its row is in DESIGN.md "Leaves".
//
// OPA's abs, ceil, floor and round work on the number's exact decimal value: ceil and floor answer the
// neighbouring integers, and round the nearest integer, halves away from zero.

import { num, decimalOf } from '../core/number.js';
import { operandOf } from '../core/operands.js';
import { defineBuiltin } from '../core/registry.js';

function parts(name, value) {
  operandOf(name, 1, value, 'number');
  const { sign, digits, exp } = decimalOf(value);
  const shift = exp - BigInt(digits.length);
  if (digits === '') return { sign, whole: 0n, fraction: 0n, scale: 1n };
  if (shift >= 0n) return { sign, whole: BigInt(digits) * 10n ** shift, fraction: 0n, scale: 1n };
  const scale = 10n ** -shift;
  return { sign, whole: BigInt(digits) / scale, fraction: BigInt(digits) % scale, scale };
}

function signed(sign, magnitude) {
  return num(sign < 0 && magnitude !== 0n ? -magnitude : magnitude);
}

defineBuiltin('abs', {
  fn: ([value]) => {
    operandOf('abs', 1, value, 'number');
    return num(value.text.startsWith('-') ? value.text.slice(1) : value.text);
  },
});

defineBuiltin('ceil', {
  fn: ([value]) => {
    const { sign, whole, fraction } = parts('ceil', value);
    return signed(sign, whole + (sign > 0 && fraction !== 0n ? 1n : 0n));
  },
});

defineBuiltin('floor', {
  fn: ([value]) => {
    const { sign, whole, fraction } = parts('floor', value);
    return signed(sign, whole + (sign < 0 && fraction !== 0n ? 1n : 0n));
  },
});

defineBuiltin('round', {
  fn: ([value]) => {
    const { sign, whole, fraction, scale } = parts('round', value);
    return signed(sign, whole + (fraction * 2n >= scale ? 1n : 0n));
  },
});
