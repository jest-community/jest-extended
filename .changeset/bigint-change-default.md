---
'jest-extended': patch
---

Fix `toChangeBy` so that omitting the expected change defaults to `1n` for BigInt values.
