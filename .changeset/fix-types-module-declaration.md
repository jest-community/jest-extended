---
'jest-extended': patch
---

Convert `types/index.d.ts` from an ambient script into a proper TypeScript module using `declare global` and `export = matchers` to resolve TS2306 (`is not a module`) errors.
