// L019-virtual-docs: Virtual documents: a ref that stops above rules (a package as an object), variables in refs over
// the rule tree, dynamic dispatch. Its row is in DESIGN.md "Leaves".
//
// The extent of a rule-tree node is the object of every child's document: a child holding rules contributes its
// rule set's value, a child holding none contributes its own extent, recursively. A child whose document is
// undefined -- an undefined complete rule, or a function, which has no document value -- is omitted, while an
// empty extent or an empty partial set/object still stands as a defined (empty) document. Errors a child's rules
// raise (a conflict, a builtin error) propagate, as OPA raises them for the whole package document.

import { defineHook } from '../core/registry.js';
import { objectOf } from '../core/value.js';
import { nodeDocument } from './eval/rules.js';

function extent(node, ctx) {
  const pairs = [];
  for (const child of node.children.values()) {
    const value = child.rules === null ? extent(child, ctx) : nodeDocument(child, ctx);
    if (value !== undefined) pairs.push([child.key, value]);
  }
  return objectOf(pairs);
}

defineHook('extent', extent);
