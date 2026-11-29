---
'jest-extended': patch
---

Restrict Jest's inverse asymmetric matcher types to matchers supported at runtime. TypeScript now rejects `expect.not.anything()` while continuing to allow custom inverse matchers.
