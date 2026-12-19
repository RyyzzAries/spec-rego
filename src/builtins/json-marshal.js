// L065-json-marshal: json.marshal, Go's encoding of a value. Its row is in DESIGN.md "Leaves".
//
// OPA's json.marshal writes a value as Go's encoding/json does: object keys in string order, a non-string
// key as its own JSON text, a set as an array in value order, and <, > and & escaped in strings.

import { defineBuiltin } from '../core/registry.js';
import { compareStrings, isArray, isNumber, isSet, isString } from '../core/value.js';

function stringJson(text) {
  return JSON.stringify(text)
    .replaceAll('<', '\\u003c').replaceAll('>', '\\u003e').replaceAll('&', '\\u0026')
    .replaceAll('\u2028', '\\u2028').replaceAll('\u2029', '\\u2029');
}

function entriesOf(object) {
  const byKey = new Map();
  for (const [key, value] of object.entries()) byKey.set(isString(key) ? key : marshal(key), value);
  return [...byKey.entries()].sort(([a], [b]) => compareStrings(a, b));
}

function marshal(value) {
  if (value === null || typeof value === 'boolean') return String(value);
  if (isNumber(value)) return value.text;
  if (isString(value)) return stringJson(value);
  if (isArray(value)) return `[${value.map(marshal).join(',')}]`;
  if (isSet(value)) return `[${value.values().map(marshal).join(',')}]`;
  return `{${entriesOf(value).map(([key, item]) => `${stringJson(key)}:${marshal(item)}`).join(',')}}`;
}

defineBuiltin('json.marshal', { fn: ([value]) => marshal(value) });
