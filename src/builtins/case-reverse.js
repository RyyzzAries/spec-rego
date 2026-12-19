// L058-case-reverse: lower, upper, strings.reverse. Its row is in DESIGN.md "Leaves".
//
// OPA's lower and upper map each code point through Go's simple case maps, leaving a code point whose case
// mapping is not a single code point as it is. strings.reverse reverses the code points.

import { operandOf } from '../core/operands.js';
import { defineBuiltin } from '../core/registry.js';

function mapCase(name, text, map) {
  operandOf(name, 1, text, 'string');
  return [...text].map((char) => {
    const mapped = map(char);
    return [...mapped].length === 1 ? mapped : char;
  }).join('');
}

defineBuiltin('lower', { fn: ([text]) => mapCase('lower', text, (char) => char.toLowerCase()) });
defineBuiltin('upper', { fn: ([text]) => mapCase('upper', text, (char) => char.toUpperCase()) });

defineBuiltin('strings.reverse', {
  fn: ([text]) => [...operandOf('strings.reverse', 1, text, 'string')].reverse().join(''),
});
