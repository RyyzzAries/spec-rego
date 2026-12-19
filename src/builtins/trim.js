// L057-trim: trim, trim_left, trim_right, trim_prefix, trim_suffix, trim_space. Its row is in DESIGN.md
// "Leaves".
//
// OPA's trim family follows Go's strings package: trim and its one-sided forms cut every leading or trailing
// code point found in the cutset, trim_prefix and trim_suffix remove one whole affix, and trim_space cuts
// Go's unicode.IsSpace code points.

import { operandOf } from '../core/operands.js';
import { defineBuiltin } from '../core/registry.js';

const SPACE = new Set([
  '\t', '\n', '\v', '\f', '\r', ' ', '\u0085', '\u00a0', '\u1680',
  '\u2000', '\u2001', '\u2002', '\u2003', '\u2004', '\u2005', '\u2006',
  '\u2007', '\u2008', '\u2009', '\u200a', '\u2028', '\u2029', '\u202f',
  '\u205f', '\u3000',
]);

function cut(text, cutset, left, right) {
  const chars = [...text];
  let start = 0;
  let end = chars.length;
  if (left) while (start < end && cutset.has(chars[start])) start++;
  if (right) while (end > start && cutset.has(chars[end - 1])) end--;
  return chars.slice(start, end).join('');
}

function trimmer(name, left, right) {
  return ([text, cutset]) => cut(
    operandOf(name, 1, text, 'string'),
    new Set([...operandOf(name, 2, cutset, 'string')]),
    left,
    right,
  );
}

defineBuiltin('trim', { fn: trimmer('trim', true, true) });
defineBuiltin('trim_left', { fn: trimmer('trim_left', true, false) });
defineBuiltin('trim_right', { fn: trimmer('trim_right', false, true) });

defineBuiltin('trim_prefix', {
  fn: ([text, prefix]) => {
    operandOf('trim_prefix', 1, text, 'string');
    operandOf('trim_prefix', 2, prefix, 'string');
    return text.startsWith(prefix) ? text.slice(prefix.length) : text;
  },
});

defineBuiltin('trim_suffix', {
  fn: ([text, suffix]) => {
    operandOf('trim_suffix', 1, text, 'string');
    operandOf('trim_suffix', 2, suffix, 'string');
    return suffix !== '' && text.endsWith(suffix) ? text.slice(0, -suffix.length) : text;
  },
});

defineBuiltin('trim_space', {
  fn: ([text]) => cut(operandOf('trim_space', 1, text, 'string'), SPACE, true, true),
});
