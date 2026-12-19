// L059-search: contains, indexof, indexof_n, strings.count. Its row is in DESIGN.md "Leaves".
//
// OPA's contains tests a substring. indexof and indexof_n answer code point indices of a search string's
// non-overlapping occurrences, refusing an empty search string; strings.count counts those occurrences,
// with an empty needle counting every position including both ends.

import { num } from '../core/number.js';
import { builtinError, operandOf } from '../core/operands.js';
import { defineBuiltin } from '../core/registry.js';
import { arrayOf } from '../core/value.js';

function occurrences(name, text, search) {
  operandOf(name, 1, text, 'string');
  operandOf(name, 2, search, 'string');
  if (search === '') throw builtinError(name, 'empty search character');
  const found = [];
  let from = 0;
  for (;;) {
    const at = text.indexOf(search, from);
    if (at === -1) return found;
    found.push([...text.slice(0, at)].length);
    from = at + search.length;
  }
}

defineBuiltin('contains', {
  fn: ([text, search]) => operandOf('contains', 1, text, 'string')
    .includes(operandOf('contains', 2, search, 'string')),
});

defineBuiltin('indexof', {
  fn: ([text, search]) => num(occurrences('indexof', text, search)[0] ?? -1),
});

defineBuiltin('indexof_n', {
  fn: ([text, search]) => arrayOf(occurrences('indexof_n', text, search).map(num)),
});

defineBuiltin('strings.count', {
  fn: ([text, search]) => {
    operandOf('strings.count', 1, text, 'string');
    operandOf('strings.count', 2, search, 'string');
    if (search === '') return num([...text].length + 1);
    return num(occurrences('strings.count', text, search).length);
  },
});
