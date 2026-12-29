---
'jest-extended': patch
---

Optimize `toContainAllEntries` to use `Object.keys` and a `Set` lookup instead of `Object.entries` and an O(N * M) scan.
