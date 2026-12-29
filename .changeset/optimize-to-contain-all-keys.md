---
'jest-extended': patch
---

Optimize `toContainAllKeys` with an `O(N)` `Set` fast path for plain string keys without custom equality testers.
