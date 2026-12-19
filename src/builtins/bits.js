// L042-bits: bits.and, bits.or, bits.xor, bits.negate, bits.lsh, bits.rsh over arbitrary-precision integers.
// Its row is in DESIGN.md "Leaves".
//
// OPA's bits builtins work on integer numbers of any size. A floating-point operand, and a negative shift
// count, are refused in OPA's words.

import { num, toBigInt } from '../core/number.js';
import { operandError, operandOf } from '../core/operands.js';
import { defineBuiltin } from '../core/registry.js';

function integer(name, pos, value) {
  operandOf(name, pos, value, 'number');
  const result = toBigInt(value);
  if (result === null) throw operandError(name, pos, 'must be integer number but got floating-point number');
  return result;
}

function shift(name, value) {
  const result = integer(name, 2, value);
  if (result < 0n) throw operandError(name, 2, 'must be an unsigned integer number but got a negative integer');
  return result;
}

defineBuiltin('bits.and', { fn: ([a, b]) => num(integer('bits.and', 1, a) & integer('bits.and', 2, b)) });
defineBuiltin('bits.or', { fn: ([a, b]) => num(integer('bits.or', 1, a) | integer('bits.or', 2, b)) });
defineBuiltin('bits.xor', { fn: ([a, b]) => num(integer('bits.xor', 1, a) ^ integer('bits.xor', 2, b)) });
defineBuiltin('bits.negate', { fn: ([a]) => num(~integer('bits.negate', 1, a)) });
defineBuiltin('bits.lsh', { fn: ([a, b]) => num(integer('bits.lsh', 1, a) << shift('bits.lsh', b)) });
defineBuiltin('bits.rsh', { fn: ([a, b]) => num(integer('bits.rsh', 1, a) >> shift('bits.rsh', b)) });
