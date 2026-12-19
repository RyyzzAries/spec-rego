// L056-affixes: startswith, endswith, strings.any_prefix_match, strings.any_suffix_match. Its row is in
// DESIGN.md "Leaves".
//
// OPA's startswith and endswith test one string against an affix. The any_*_match builtins take a string or
// a collection of strings on each side and answer whether any string carries any of the affixes; every
// element is type-checked before any match is reported.

import { operandElementError, operandOf } from '../core/operands.js';
import { defineBuiltin } from '../core/registry.js';
import { isArray, isSet, isString } from '../core/value.js';

function stringsOf(name, pos, value) {
  operandOf(name, pos, value, 'string', 'set', 'array');
  if (isString(value)) return [value];
  const items = isArray(value) ? value : isSet(value) ? value.values() : [];
  for (const item of items) {
    if (!isString(item)) throw operandElementError(name, pos, value, item, 'string');
  }
  return items;
}

function anyMatch(name, [left, right], test) {
  const texts = stringsOf(name, 1, left);
  const affixes = stringsOf(name, 2, right);
  return texts.some((text) => affixes.some((affix) => test(text, affix)));
}

defineBuiltin('startswith', {
  fn: ([text, prefix]) => operandOf('startswith', 1, text, 'string')
    .startsWith(operandOf('startswith', 2, prefix, 'string')),
});

defineBuiltin('endswith', {
  fn: ([text, suffix]) => operandOf('endswith', 1, text, 'string')
    .endsWith(operandOf('endswith', 2, suffix, 'string')),
});

defineBuiltin('strings.any_prefix_match', {
  fn: (args) => anyMatch('strings.any_prefix_match', args, (text, affix) => text.startsWith(affix)),
});

defineBuiltin('strings.any_suffix_match', {
  fn: (args) => anyMatch('strings.any_suffix_match', args, (text, affix) => text.endsWith(affix)),
});
