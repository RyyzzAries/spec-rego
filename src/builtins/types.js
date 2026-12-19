// L054-types: is_array, is_boolean, is_null, is_number, is_object, is_set, is_string, type_name. Its row is in
// DESIGN.md "Leaves".
//
// OPA's type builtins accept a value of any type and answer whether it has the named type; type_name answers
// OPA's name for the value's type. None of them refuses an operand, so none of them throws for a Rego value.

import { defineBuiltin } from '../core/registry.js';
import { typeName } from '../core/value.js';

const isType = (name) => ({ fn: ([value]) => typeName(value) === name });

defineBuiltin('is_array', isType('array'));
defineBuiltin('is_boolean', isType('boolean'));
defineBuiltin('is_null', isType('null'));
defineBuiltin('is_number', isType('number'));
defineBuiltin('is_object', isType('object'));
defineBuiltin('is_set', isType('set'));
defineBuiltin('is_string', isType('string'));
defineBuiltin('type_name', { fn: ([value]) => typeName(value) });
