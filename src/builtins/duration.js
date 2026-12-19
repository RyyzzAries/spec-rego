// L094-duration: time.parse_duration_ns (Go's time.ParseDuration). Its row is in DESIGN.md "Leaves".
//
// OPA's time.parse_duration_ns reads a signed sequence of decimal numbers with unit suffixes, extended with
// d, w and y (a year of 365 days), and answers nanoseconds within the int64 range.

import { num } from '../core/number.js';
import { builtinError, operandOf } from '../core/operands.js';
import { defineBuiltin } from '../core/registry.js';

const UNITS = {
  ns: 1n,
  us: 1000n,
  'µs': 1000n,
  'μs': 1000n,
  ms: 1000000n,
  s: 1000000000n,
  m: 60000000000n,
  h: 3600000000000n,
  d: 86400000000000n,
  w: 604800000000000n,
  y: 31536000000000000n,
};
const MAX = 9223372036854775807n;
const MIN = -9223372036854775808n;

defineBuiltin('time.parse_duration_ns', {
  fn: ([text]) => {
    operandOf('time.parse_duration_ns', 1, text, 'string');
    let rest = text;
    let sign = 1n;
    if (rest.startsWith('-') || rest.startsWith('+')) {
      sign = rest[0] === '-' ? -1n : 1n;
      rest = rest.slice(1);
    }
    if (rest === '0') return num(0);
    if (rest === '') throw builtinError('time.parse_duration_ns', 'invalid duration');
    let total = 0n;
    while (rest !== '') {
      const match = /^([0-9]+(?:\.[0-9]*)?|\.[0-9]+)(ns|us|µs|μs|ms|s|m|h|d|w|y)/.exec(rest);
      if (match === null) throw builtinError('time.parse_duration_ns', `invalid duration ${JSON.stringify(text)}`);
      const [whole, fraction = ''] = match[1].split('.');
      const scale = 10n ** BigInt(fraction.length);
      const scaled = (BigInt(whole || '0') * scale + BigInt(fraction || '0')) * UNITS[match[2]];
      total += scaled / scale;
      rest = rest.slice(match[0].length);
    }
    const result = sign * total;
    if (result > MAX || result < MIN) throw builtinError('time.parse_duration_ns', 'duration out of range');
    return num(result);
  },
});
