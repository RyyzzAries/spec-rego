// L068-walk: walk: every [path, value] of a document, as a relation. Its row is in DESIGN.md "Leaves".
//
// OPA's walk yields the document itself at the empty path and every nested value at its path: an object key,
// an array index, or a set element as the path segment.

import { num } from '../core/number.js';
import { defineBuiltin } from '../core/registry.js';
import { arrayOf, isArray, isObject, isSet } from '../core/value.js';

function* walk(value, path) {
  yield arrayOf([arrayOf(path), value]);
  if (isObject(value)) {
    for (const [key, item] of value.entries()) yield* walk(item, [...path, key]);
  } else if (isArray(value)) {
    for (let index = 0; index < value.length; index++) yield* walk(value[index], [...path, num(index)]);
  } else if (isSet(value)) {
    for (const item of value.values()) yield* walk(item, [...path, item]);
  }
}

defineBuiltin('walk', { relation: ([value]) => walk(value, []) });
