// L090-time-rfc3339: time.parse_rfc3339_ns in UTC. Its row is in DESIGN.md "Leaves".
//
// OPA's time.parse_rfc3339_ns reads an RFC 3339 timestamp with its UTC offset and answers nanoseconds since
// the Unix epoch, refusing a time outside the int64 nanosecond range.

import { num } from '../core/number.js';
import { builtinError, operandOf } from '../core/operands.js';
import { defineBuiltin } from '../core/registry.js';

const RFC3339 = /^([0-9]{4})-([0-9]{2})-([0-9]{2})[Tt ]([0-9]{2}):([0-9]{2}):([0-9]{2})(?:\.([0-9]+))?([Zz]|[+-][0-9]{2}:[0-9]{2})$/;
const MAX = 9223372036854775807n;
const MIN = -9223372036854775808n;

function daysFromCivil(year, month, day) {
  const y = month <= 2 ? year - 1 : year;
  const era = Math.floor(y / 400);
  const yoe = y - era * 400;
  const mp = (month + 9) % 12;
  const doy = Math.floor((153 * mp + 2) / 5) + day - 1;
  const doe = yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy;
  return era * 146097 + doe - 719468;
}

defineBuiltin('time.parse_rfc3339_ns', {
  fn: ([text]) => {
    operandOf('time.parse_rfc3339_ns', 1, text, 'string');
    const match = RFC3339.exec(text);
    if (match === null) throw builtinError('time.parse_rfc3339_ns', `parsing time ${JSON.stringify(text)} as RFC3339`);
    const [year, month, day, hour, minute, second] = match.slice(1, 7).map(Number);
    const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
    const monthDays = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1];
    if (month < 1 || month > 12 || day < 1 || day > monthDays || hour > 23 || minute > 59 || second > 60) {
      throw builtinError('time.parse_rfc3339_ns', `parsing time ${JSON.stringify(text)} as RFC3339`);
    }
    let offset = 0;
    if (!/^[Zz]$/.test(match[8])) {
      const sign = match[8][0] === '-' ? -1 : 1;
      offset = sign * (Number(match[8].slice(1, 3)) * 3600 + Number(match[8].slice(4, 6)) * 60);
    }
    const fraction = BigInt((match[7] ?? '').padEnd(9, '0').slice(0, 9) || '0');
    const seconds = BigInt(daysFromCivil(year, month, day)) * 86400n
      + BigInt(hour * 3600 + minute * 60 + second - offset);
    const result = seconds * 1000000000n + fraction;
    if (result > MAX || result < MIN) throw builtinError('time.parse_rfc3339_ns', 'time outside of valid range');
    return num(result);
  },
});
