---
'jest-extended': major
---

Stop coercing inputs in `toBeInteger` and `toBeInRange`.

`toBeInteger` now accepts only integer Number primitives and BigInt primitives.
Numeric strings, boxed numbers, arrays, and other objects no longer pass.

`toBeInRange` now requires each array element to be a Number or BigInt primitive
that satisfies the inclusive lower and exclusive upper bounds. It rejects numeric
strings, objects, `null`, `undefined`, `NaN`, and sparse array holes instead of
coercing or silently accepting them. Mixed Number and BigInt values remain
supported without conversion to Number. Empty arrays still pass.

If conversion is intended, make it explicit with `Number(value)` before asserting,
for example `expect(Number('42')).toBeInteger()`. For arrays, convert elements explicitly,
for example `expect(values.map(Number)).toBeInRange(0, 10)`.
