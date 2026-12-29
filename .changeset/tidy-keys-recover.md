---
'jest-extended': patch
---

Fix `toContainAllKeys` throwing a `TypeError` for `null`/`undefined` and print the raw received value in failure messages for non-object inputs
