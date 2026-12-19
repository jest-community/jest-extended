---
'jest-extended': patch
---

Optimize `toIncludeSamePartialMembers` and `toIncludeAllPartialMembers` by hoisting `Object.entries` and `equals` closures out of inner loops, replacing `reduce` + `slice`/`concat` array copying with a `Uint8Array` tracking matched indices, and short-circuiting immediately on the first unmatched partial member.
