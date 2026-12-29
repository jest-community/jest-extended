---
'jest-extended': patch
---

Keep global and sticky regular expressions reusable in `.toHaveThrown()` and `.toThrowWithMessage()` by matching each message from the start without changing the supplied pattern's `lastIndex`.
