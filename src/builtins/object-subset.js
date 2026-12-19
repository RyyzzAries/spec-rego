// L053-object-subset: object.subset. Its row is in DESIGN.md "Leaves".
//
// OPA's object.subset(super, sub) answers whether sub is contained in super: recursively for objects, by
// membership for sets, and as a contiguous run for arrays. An array also contains a set of its elements.

import { defineBuiltin } from '../core/registry.js';
import { equal, isArray, isObject, isSet } from '../core/value.js';

function subset(superValue, sub) {
  if (isObject(superValue) && isObject(sub)) {
    return sub.entries().every(([key, value]) => {
      const found = superValue.get(key);
      return found !== undefined && subset(found, value);
    });
  }
  if (isSet(superValue) && isSet(sub)) return sub.values().every((value) => superValue.has(value));
  if (isArray(superValue) && isSet(sub)) {
    return sub.values().every((value) => superValue.some((item) => equal(item, value)));
  }
  if (isArray(superValue) && isArray(sub)) {
    if (sub.length === 0) return true;
    for (let start = 0; start + sub.length <= superValue.length; start++) {
      if (sub.every((value, index) => subset(superValue[start + index], value))) return true;
    }
    return false;
  }
  return equal(superValue, sub);
}

defineBuiltin('object.subset', { fn: ([superValue, sub]) => subset(superValue, sub) });
