---
'jest-extended': patch
---

Fix `toIncludeSameMembers`, `toIncludeSamePartialMembers` and `toContainAllValues` failing when a looser expected item (such as `expect.anything()` or a smaller partial object) comes before a stricter one and takes the only element the stricter one can match.
