// L043-count: count over arrays, objects, sets and strings (code points). Its row is in DESIGN.md "Leaves".
//
// OPA's count answers the number of elements in an array, object or set, and the number of Unicode code points
// in a string. Any other operand is refused in OPA's words.

import { num } from '../core/number.js';
import { operandOf } from '../core/operands.js';
import { defineBuiltin } from '../core/registry.js';
import { SIMPLE_BUILTINS } from '../eval/eval/builtins.js';

// L005-eval answers count inside the evaluator as a stopgap until this leaf lands, counting a string's UTF-16
// units and leaving a refused operand undefined. Retiring the name sends calls through the builtin table.
SIMPLE_BUILTINS.delete('count');

defineBuiltin('count', {
  fn: ([value]) => {
    operandOf('count', 1, value, 'array', 'object', 'set', 'string');
    if (typeof value === 'string') return num([...value].length);
    if (Array.isArray(value)) return num(value.length);
    return num(value.size);
  },
});
