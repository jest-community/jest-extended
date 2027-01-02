---
'jest-extended': patch
---

Fix `toIncludeAllPartialMembers` and `toIncludeSamePartialMembers` matching any value when the expected member is a number, boolean, Date, Map or Set, matching strings by prefix, and throwing for `null` and `undefined`.
