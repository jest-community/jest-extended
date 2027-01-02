---
'jest-extended': patch
---

Compare members without properties, such as numbers, strings, `null`, dates and sets, as a whole in `.toIncludeAllPartialMembers()`, `.toIncludeSamePartialMembers()` and `.toPartiallyContain()`. Most of them used to match every value, so `expect([1, 2]).toIncludeAllPartialMembers([3])` passed. Asymmetric matchers work as members now.
