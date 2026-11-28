---
'jest-extended': patch
---

Augment the `expect` module's `Matchers` and `AsymmetricMatchers` interfaces in `types/index.d.ts` so `jest-extended` matchers type-check when importing `expect` from `@jest/globals`.
