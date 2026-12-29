---
'jest-extended': patch
---

Recognise `Date` objects from another realm in `toBeValidDate`, `toBeAfter`, `toBeBefore`, `toBeAfterOrEqualTo`, `toBeBeforeOrEqualTo` and `toBeBetween`. In Jest these include the `atime`/`mtime`/`ctime`/`birthtime` values of `fs.Stats`, which Node creates outside the test sandbox, so `instanceof Date` is false for them.
