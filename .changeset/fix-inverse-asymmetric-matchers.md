---
'jest-extended': patch
---

Fix `jest.InverseAsymmetricMatchers` to extend `CustomMatchers<any>` instead of `jest.Expect` so non-existent inverse matchers like `expect.not.anything()` are no longer allowed by TypeScript.
