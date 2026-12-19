// L060-replace-substring: replace, strings.replace_n, substring. Its row is in DESIGN.md "Leaves".
//
// OPA's replace substitutes every non-overlapping occurrence of a search string. strings.replace_n takes a
// pattern object and, scanning left to right, tries its patterns in key order at each position; replaced
// output is not re-scanned. substring takes code points from an offset, a length of -1 meaning the rest.

import { toBigInt } from '../core/number.js';
import { builtinError, operandError, operandOf } from '../core/operands.js';
import { defineBuiltin } from '../core/registry.js';
import { isString } from '../core/value.js';

defineBuiltin('replace', {
  fn: ([text, search, replacement]) => {
    operandOf('replace', 1, text, 'string');
    operandOf('replace', 2, search, 'string');
    operandOf('replace', 3, replacement, 'string');
    if (search === '') return replacement + [...text].map((char) => char + replacement).join('');
    return text.split(search).join(replacement);
  },
});

defineBuiltin('strings.replace_n', {
  fn: ([patterns, text]) => {
    operandOf('strings.replace_n', 1, patterns, 'object');
    operandOf('strings.replace_n', 2, text, 'string');
    const entries = patterns.entries().map(([key, value]) => {
      if (!isString(key)) throw operandError('strings.replace_n', 1, 'non-string key found in pattern object');
      if (!isString(value)) throw operandError('strings.replace_n', 1, 'non-string value found in pattern object');
      return [key, value];
    }).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
    let out = '';
    let rest = text;
    const empty = entries.find(([key]) => key === '');
    for (;;) {
      if (empty !== undefined) out += empty[1];
      if (rest === '') return out;
      const hit = entries.find(([key]) => key !== '' && rest.startsWith(key));
      if (hit !== undefined) {
        out += hit[1];
        rest = rest.slice(hit[0].length);
        continue;
      }
      const [char] = [...rest];
      out += char;
      rest = rest.slice(char.length);
    }
  },
});

defineBuiltin('substring', {
  fn: ([text, start, length]) => {
    operandOf('substring', 1, text, 'string');
    operandOf('substring', 2, start, 'number');
    operandOf('substring', 3, length, 'number');
    const offset = toBigInt(start);
    const count = toBigInt(length);
    if (offset === null || count === null) return undefined;
    if (offset < 0n) throw builtinError('substring', 'negative offset');
    const chars = [...text];
    const from = Number(offset);
    if (count < 0n) return chars.slice(from).join('');
    return chars.slice(from, from + Number(count)).join('');
  },
});
