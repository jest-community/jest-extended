---
'jest-extended': major
---

Require primitive string arguments in `toStartWith`, `toEndWith`, `toIncludeMultiple`, `toIncludeRepeated`, and `toEqualIgnoringWhitespace`. Invalid inputs are mismatches, including boxed strings and sparse substring arrays. `toIncludeMultiple` requires an array of primitive strings, and `toIncludeRepeated` requires a number for the occurrence count.

If you intend to match a value's string representation, convert it explicitly with `expect('123').toStartWith(String(1))` or `expect('123').toIncludeMultiple([1, 3].map(String))`.
