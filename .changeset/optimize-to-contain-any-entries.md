---
'jest-extended': patch
---

Optimize `toContainAnyEntries` to use direct property lookups via `containsEntry` instead of materializing `Object.entries(actual)`, reducing worst-case complexity from `O(N * M)` to `O(M)`.
