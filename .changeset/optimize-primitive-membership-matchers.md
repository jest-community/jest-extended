---
'jest-extended': patch
---

Add an `O(N + M)` `Set`/`Map` fast path for primitive-only comparisons in `toIncludeAnyMembers`, `toIncludeAllMembers`, `toIncludeSameMembers`, `toContainAnyValues`, `toContainValues`, and `toContainAllValues` when no custom equality testers are registered.
