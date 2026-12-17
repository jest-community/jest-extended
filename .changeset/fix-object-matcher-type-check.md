---
'jest-extended': major
---

Use a consistent `Object.prototype.toString.call(value) === '[object Object]'` check across all object matchers (`toBeObject`, `toBeEmptyObject`, and `toContain*` key/value/entry matchers).

Built-in non-plain objects such as `Date`, `RegExp`, `Map`, `Set`, and `Error` no longer pass `toBeObject()`, `toBeEmptyObject()`, or `toContain*` object matchers (restoring pre-#749 `jest-get-type` semantics). `toContainKeys`, `toContainAnyKeys`, `toContainEntry`, and `toContainEntries` also now consistently reject arrays, strings, and non-objects.
