// L050-object-get-keys: object.get (a key or a path), object.keys. Its row is in DESIGN.md "Leaves".
//
// OPA's object.get answers the value at a key, or at the end of an array path through nested objects and
// arrays, and the default value when any step is absent. object.keys answers the set of an object's keys.

import { toBigInt } from '../core/number.js';
import { operandOf } from '../core/operands.js';
import { defineBuiltin } from '../core/registry.js';
import { isArray, isNumber, isObject, setOf } from '../core/value.js';

function step(value, key) {
  if (isObject(value)) return value.get(key);
  if (isArray(value) && isNumber(key)) {
    const index = toBigInt(key);
    if (index !== null && index >= 0n && index < BigInt(value.length)) return value[Number(index)];
  }
  return undefined;
}

defineBuiltin('object.get', {
  fn: ([object, key, fallback]) => {
    operandOf('object.get', 1, object, 'object');
    if (!isArray(key)) return object.get(key) ?? fallback;
    let value = object;
    for (const part of key) {
      value = step(value, part);
      if (value === undefined) return fallback;
    }
    return value;
  },
});

defineBuiltin('object.keys', {
  fn: ([object]) => setOf(operandOf('object.keys', 1, object, 'object').keys()),
});
