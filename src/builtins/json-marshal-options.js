// L066-json-marshal-options: json.marshal_with_options: prefix, indent, pretty. Its row is in DESIGN.md
// "Leaves".
//
// OPA's json.marshal_with_options writes Go's indented encoding when pretty is set, or when a prefix or
// indent is given without pretty being false; the default indent is a tab. An unknown option key is refused.

import { operandError, operandOf } from '../core/operands.js';
import { defineBuiltin } from '../core/registry.js';
import { compareStrings, isArray, isBoolean, isNumber, isObject, isSet, isString } from '../core/value.js';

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

function pretty(value, prefix, indent, depth) {
  const pad = prefix + indent.repeat(depth);
  const inner = prefix + indent.repeat(depth + 1);
  if (isArray(value) || isSet(value)) {
    const items = isArray(value) ? value : value.values();
    if (items.length === 0) return '[]';
    return `[\n${items.map((item) => inner + pretty(item, prefix, indent, depth + 1)).join(',\n')}\n${pad}]`;
  }
  if (isObject(value)) {
    const entries = entriesOf(value);
    if (entries.length === 0) return '{}';
    const lines = entries.map(([key, item]) => `${inner}${stringJson(key)}: ${pretty(item, prefix, indent, depth + 1)}`);
    return `{\n${lines.join(',\n')}\n${pad}}`;
  }
  return marshal(value);
}

defineBuiltin('json.marshal_with_options', {
  fn: ([value, options]) => {
    operandOf('json.marshal_with_options', 2, options, 'object');
    let prefix = '';
    let indent = '\t';
    let wantPretty = false;
    let prettySet = false;
    for (const [key, item] of options.entries()) {
      if (key === 'prefix') { operandOf('json.marshal_with_options', 2, item, 'string'); prefix = item; }
      else if (key === 'indent') { operandOf('json.marshal_with_options', 2, item, 'string'); indent = item; }
      else if (key === 'pretty') {
        operandOf('json.marshal_with_options', 2, item, 'boolean');
        wantPretty = item;
        prettySet = isBoolean(item);
      } else {
        throw operandError('json.marshal_with_options', 2, `object contained unknown key ${JSON.stringify(String(key))}`);
      }
    }
    if (!prettySet && (prefix !== '' || indent !== '\t')) wantPretty = true;
    if (!wantPretty) return marshal(value);
    return prefix + pretty(value, prefix, indent, 0);
  },
});
