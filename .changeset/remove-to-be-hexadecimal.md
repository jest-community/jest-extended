---
'jest-extended': major
---

Remove `.toBeHexadecimal()`, which only matched 3- and 6-digit CSS hex colors rather than general hexadecimal strings ([#196](https://github.com/jest-community/jest-extended/issues/196)). Use `expect(value).toMatch(/^#([a-f0-9]{6}|[a-f0-9]{3})$/i)` for CSS hex colors or `expect(value).toMatch(/^[a-f0-9]+$/i)` for general hexadecimal strings.
