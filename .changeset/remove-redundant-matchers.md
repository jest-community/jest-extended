---
'jest-extended': major
---

Remove `.toBeNaN()`, `.toBeDate()`, and `.toInclude()` ([#281](https://github.com/jest-community/jest-extended/issues/281)):

- `.toBeNaN()` shadowed Jest's built-in `.toBeNaN()`. Use Jest's built-in `expect(value).toBeNaN()` (or `expect.toSatisfy(Number.isNaN)` for asymmetric matching).
- `.toBeDate()` was an exact duplicate of `.toBeValidDate()`. Use `.toBeValidDate()` to check for a valid `Date`, or Jest's built-in `expect(value).toBeInstanceOf(Date)` / `expect.any(Date)` to check only for a `Date` instance.
- `.toInclude()` duplicated Jest's built-in `.toContain()` and `expect.stringContaining()`. Use `expect(str).toContain(substring)` or `expect.stringContaining(substring)`.
