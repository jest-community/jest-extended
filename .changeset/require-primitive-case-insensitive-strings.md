---
'jest-extended': major
---

Require primitive strings on both sides of `toEqualCaseInsensitive`. Non-string values, including boxed strings, are treated as mismatches.

If you intend to compare string representations, convert the inputs explicitly. For example, use `expect(String(123)).toEqualCaseInsensitive('123')`.
