// L063-json-remove: json.remove. Its row is in DESIGN.md "Leaves".
//
// OPA's json.remove answers the object with the named paths removed, each path a slash-separated string or
// an array of segments. Removing an array element closes the gap.

import { operandError, operandOf } from '../core/operands.js';
import { defineBuiltin } from '../core/registry.js';
import { arrayOf, isArray, isObject, isString, keyOf, objectOf, typeName } from '../core/value.js';

function trieOf(name, paths) {
  operandOf(name, 2, paths, 'set', 'array');
  const items = isArray(paths) ? paths : paths.values();
  const root = { terminal: false, children: new Map() };
  for (const item of items) {
    let segments;
    if (isString(item)) segments = item === '' ? [] : item.split('/');
    else if (isArray(item)) segments = item;
    else throw operandError(name, 2, `must be one of {set, array} containing string paths or array of path segments but got ${typeName(item)}`);
    let node = root;
    for (const segment of segments) {
      const key = keyOf(segment);
      if (!node.children.has(key)) node.children.set(key, { segment, node: { terminal: false, children: new Map() } });
      node = node.children.get(key).node;
    }
    node.terminal = true;
  }
  return root;
}

function childFor(node, key, index) {
  return node.children.get(keyOf(key))?.node
    ?? (index === undefined ? undefined : node.children.get(keyOf(String(index)))?.node);
}

function remove(value, node) {
  if (isObject(value)) {
    const entries = [];
    for (const [key, item] of value.entries()) {
      const child = childFor(node, key);
      if (child === undefined) entries.push([key, item]);
      else if (!child.terminal) entries.push([key, remove(item, child)]);
    }
    return objectOf(entries);
  }
  if (isArray(value)) {
    const items = [];
    value.forEach((item, index) => {
      const child = childFor(node, String(index), index);
      if (child === undefined) items.push(item);
      else if (!child.terminal) items.push(remove(item, child));
    });
    return arrayOf(items);
  }
  return value;
}

defineBuiltin('json.remove', {
  fn: ([object, paths]) => {
    operandOf('json.remove', 1, object, 'object');
    return remove(object, trieOf('json.remove', paths));
  },
});
