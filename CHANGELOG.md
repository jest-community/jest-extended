# jest-extended

## 8.0.0

### Major Changes

- 2e88ecc: Use a consistent `Object.prototype.toString.call(value) === '[object Object]'` check across all object matchers (`toBeObject`, `toBeEmptyObject`, and `toContain*` key/value/entry matchers).

  Built-in non-plain objects such as `Date`, `RegExp`, `Map`, `Set`, and `Error` no longer pass `toBeObject()`, `toBeEmptyObject()`, or `toContain*` object matchers (restoring pre-#749 `jest-get-type` semantics). `toContainKeys`, `toContainAnyKeys`, `toContainEntry`, and `toContainEntries` also now consistently reject arrays, strings, and non-objects.

- 2e88ecc: Remove `.toBeNaN()`, `.toBeDate()`, and `.toInclude()` ([#281](https://github.com/jest-community/jest-extended/issues/281)):

  - `.toBeNaN()` shadowed Jest's built-in `.toBeNaN()`. Use Jest's built-in `expect(value).toBeNaN()` (or `expect.toSatisfy(Number.isNaN)` for asymmetric matching).
  - `.toBeDate()` was an exact duplicate of `.toBeValidDate()`. Use `.toBeValidDate()` to check for a valid `Date`, or Jest's built-in `expect(value).toBeInstanceOf(Date)` / `expect.any(Date)` to check only for a `Date` instance.
  - `.toInclude()` duplicated Jest's built-in `.toContain()` and `expect.stringContaining()`. Use `expect(str).toContain(substring)` or `expect.stringContaining(substring)`.

- 2e88ecc: Remove `.toBeHexadecimal()`, which only matched 3- and 6-digit CSS hex colors rather than general hexadecimal strings ([#196](https://github.com/jest-community/jest-extended/issues/196)). Use `expect(value).toMatch(/^#([a-f0-9]{6}|[a-f0-9]{3})$/i)` for CSS hex colors or `expect(value).toMatch(/^[a-f0-9]+$/i)` for general hexadecimal strings.
- 192cbd3: Require primitive strings on both sides of `toEqualCaseInsensitive`. Non-string values, including boxed strings, are treated as mismatches.

  If you intend to compare string representations, convert the inputs explicitly. For example, use `expect(String(123)).toEqualCaseInsensitive('123')`.

- 2e88ecc: Stop coercing inputs in `toBeInteger` and `toBeInRange`.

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

- 7fb15a4: Require primitive string arguments in `toStartWith`, `toEndWith`, `toIncludeMultiple`, `toIncludeRepeated`, and `toEqualIgnoringWhitespace`. Invalid inputs are mismatches, including boxed strings and sparse substring arrays. `toIncludeMultiple` requires an array of primitive strings, and `toIncludeRepeated` requires a number for the occurrence count.

  If you intend to match a value's string representation, convert it explicitly with `expect('123').toStartWith(String(1))` or `expect('123').toIncludeMultiple([1, 3].map(String))`.

- 2e88ecc: Drop support for Node 20 and 25 and add support for Node 26 LTS (`^22.11.0 || ^24.11.0 || >=26.13.0`)

### Minor Changes

- 2e88ecc: Add `jest-extended/jest-globals` entry point to automatically extend `expect` from `@jest/globals` (for `injectGlobals: false` and Jest ESM mode) without declaring a global `jest` namespace in TypeScript.
- 2e88ecc: Add `.toHaveBeenCalledTimesWith(times, ...args)` matcher to assert how many times a mock was called with specific arguments ([#413](https://github.com/jest-community/jest-extended/issues/413)).
- 2e88ecc: Add `.toHaveThrown(expected?)` matcher to assert that a mock or spy function threw an error ([#377](https://github.com/jest-community/jest-extended/issues/377)).
- 2e88ecc: Add `toThrowSatisfying` matcher to assert that a thrown error or rejected promise reason satisfies a predicate function or asymmetric matcher.
- 2e88ecc: Add a dedicated `jest-extended/vitest.js` entry point for Vitest 5 with compatible matcher declarations and registration types. It preserves Vitest's overlapping matchers and does not require Jest ambient types, a registration cast, or `skipLibCheck`.
- 2e88ecc: Support non-string iterables (such as `Set`, `Map`, TypedArrays, and generators) in `toIncludeAllMembers`, `toIncludeAnyMembers`, `toIncludeSameMembers`, `toIncludeAllPartialMembers`, and `toIncludeSamePartialMembers`.
- 2e88ecc: Add `expect.jsonMatching(expected)` to compare parsed JSON strings within mock calls and other nested assertions ([#208](https://github.com/jest-community/jest-extended/issues/208)).
- 2e88ecc: Allow `.toSatisfy()`, `.toSatisfyAll()`, and `.toSatisfyAny()` to accept asymmetric matchers (such as `expect.any(Number)` or `expect.toBeObject()`) in addition to predicate functions ([#182](https://github.com/jest-community/jest-extended/issues/182)).
- 2e88ecc: Include the failing element(s) in `Failed on:` error messages for `.toSatisfyAll` and `.not.toSatisfyAny`.

### Patch Changes

- 2e88ecc: Add TypeScript declaration file (`all.d.ts`) for `jest-extended/all` to resolve TS7016 when importing `jest-extended/all` in TypeScript files.
- 2e88ecc: Type jest-extended matchers on `expect` from `@jest/globals` on Jest 28 and newer, without requiring `@types/jest`. On Jest 27, use the exported `Jest27Expect` type with the imported `expect`.
- 736bd44: Fix `toChangeBy` so that omitting the expected change defaults to `1n` for BigInt values.
- 9acf2b6: Allow `number` or `bigint` for either bound of `toBeWithin` in TypeScript, matching the existing runtime behavior.
- 6b132ad: Add regression coverage for `null` and `undefined` inputs in `toContainAnyKeys`, `toContainKey`, and `toContainKeys`. ([#885](https://github.com/jest-community/jest-extended/pull/885))
- 2e88ecc: Recognise `Date` objects from another realm in `toBeValidDate`, `toBeAfter`, `toBeBefore`, `toBeAfterOrEqualTo`, `toBeBeforeOrEqualTo` and `toBeBetween`. In Jest these include the `atime`/`mtime`/`ctime`/`birthtime` values of `fs.Stats`, which Node creates outside the test sandbox, so `instanceof Date` is false for them.
- 2e88ecc: Recognise cross-realm built-in `Error` instances, `RegExp` patterns, and boxed `String`/`Boolean` values in `toThrowWithMessage`, `toHaveThrown`, `toBeString`, `toBeBoolean`, and iterable matchers.
- 5414886: Use explicit types in the internal helpers for `toHaveBeenCalledBefore` and `toHaveBeenCalledAfter`. ([#876](https://github.com/jest-community/jest-extended/pull/876))
- 188bf2b: Reduce work when extracting object entries and values in `toContainAnyEntries`, `toContainAnyValues`, `toContainValue`, `toContainAllValues`, and `toContainValues`. ([#879](https://github.com/jest-community/jest-extended/pull/879))
- 0bdff18: Speed up `toIncludeAllPartialMembers` by reading each expected object's entries once per assertion instead of once per candidate. ([#881](https://github.com/jest-community/jest-extended/pull/881))
- 2e88ecc: Restrict Jest's inverse asymmetric matcher types to matchers supported at runtime. TypeScript now rejects `expect.not.anything()` while continuing to allow custom inverse matchers.
- 2e88ecc: Fix Map, Set and other iterable comparisons in equals-based matchers so they compare values by their entries instead of only their enumerable own properties
- 2e88ecc: Use `printExpected` and `printReceived` consistently in failure messages for `toBeAfter`, `toBeAfterOrEqualTo`, `toBeBefore`, `toBeBeforeOrEqualTo`, `toBeBetween`, and `toBeExtensible`.
- e309bde: Fix the Changesets workflow input so the release job can run the npm publish command. ([#980](https://github.com/jest-community/jest-extended/pull/980))
- 2e88ecc: Convert `types/index.d.ts` from an ambient script into a proper TypeScript module using `declare global` and `export = matchers` to resolve TS2306 (`is not a module`) errors.
- 48f5ba0: Handle empty strings safely when formatting colored matcher diffs. ([#882](https://github.com/jest-community/jest-extended/pull/882))
- 2e88ecc: Improve `toIncludeSameMembers` failure messages by reporting only missing and extra members (with a diff when both are present).
- 2e88ecc: Match literal substrings in `toIncludeRepeated` so regular expression characters are counted correctly and cannot cause syntax errors.

  If you previously passed `[.]` to count literal dots, pass `.` instead. The matcher now treats `[.]` as a literal three-character substring.

- 2e88ecc: Optimize `toIncludeSamePartialMembers` and `toIncludeAllPartialMembers` by hoisting `Object.entries` and `equals` closures out of inner loops, replacing `reduce` + `slice`/`concat` array copying with a `Uint8Array` tracking matched indices, and short-circuiting immediately on the first unmatched partial member.
- 2e88ecc: Add an `O(N + M)` `Set`/`Map` fast path for primitive-only comparisons in `toIncludeAnyMembers`, `toIncludeAllMembers`, `toIncludeSameMembers`, `toContainAnyValues`, `toContainValues`, and `toContainAllValues` when no custom equality testers are registered.
- 2e88ecc: Optimize `toContainAllEntries` to use `Object.keys` and a `Set` lookup instead of `Object.entries` and an O(N * M) scan.
- 2e88ecc: Optimize `toContainAllKeys` with an `O(N)` `Set` fast path for plain string keys without custom equality testers.
- 2e88ecc: Optimize `toContainAnyEntries` to use direct property lookups via `containsEntry` instead of materializing `Object.entries(actual)`, reducing worst-case complexity from `O(N * M)` to `O(M)`.
- 2e88ecc: Fix `toIncludeSameMembers`, `toIncludeSamePartialMembers` and `toContainAllValues` failing when a looser expected item (such as `expect.anything()` or a smaller partial object) comes before a stricter one and takes the only element the stricter one can match.
- 5b1b760: Add the project homepage and issue tracker to the published npm package metadata. ([#928](https://github.com/jest-community/jest-extended/pull/928))
- 2e88ecc: Include the resolved or rejected value in failure messages for `toResolve` and `toReject`.
- 226e4f3: Make `toBeInRange` fail with an assertion message for non-array values so that `.not.toBeInRange` passes for those values.
- 2e88ecc: Keep global and sticky regular expressions reusable in `.toHaveThrown()` and `.toThrowWithMessage()` by matching each message from the start without changing the supplied pattern's `lastIndex`.
- 7f50f06: Fix own-property checks in key and entry matchers so they handle `null`, `undefined`, and objects with a missing or shadowed `hasOwnProperty`. ([#878](https://github.com/jest-community/jest-extended/pull/878))
- 2e88ecc: Fix `toContainAllValues`, `toContainAllKeys` and `toContainAllEntries` passing when duplicates hide a missing element.
- 2e88ecc: Fix `toBeInteger` throwing a TypeError for BigInt values.
- 2e88ecc: Fix `toBeEmpty` throwing a TypeError for `null` and `undefined`. These values now produce a normal assertion failure, and `.not.toBeEmpty()` passes.
- 2e88ecc: Fix `toContainAllKeys` throwing a `TypeError` for `null`/`undefined` and print the raw received value in failure messages for non-object inputs
- 2e88ecc: Fix `toBeNegative` to reject `-Infinity`, matching its documented behavior and `toBePositive`'s handling of `Infinity`.
- 2e88ecc: Improve toHaveBeenCalledExactlyOnceWith messages
- b36780b: Check that the predicate is a function before calling it in `toSatisfy`, `toSatisfyAll`, and `toSatisfyAny`. ([#877](https://github.com/jest-community/jest-extended/pull/877))

## 7.0.0

### Major Changes

- 50a96f9: Drop support for Node 18 and 23 and add support for Node 24 and 25

## 6.0.0

### Major Changes

- 46ed810: Add BigInt support to number matchers
  and add new toBeBigInt matchers

## 5.0.3

### Patch Changes

- 3a031b6: Fix some types bugs

## 5.0.2

### Patch Changes

- 846fac2: toIncludeSameMembers should fail when passed non-arrays
- 89c99c4: toBeWithin fails with bigints

## 5.0.1

### Patch Changes

- 0886e55: Fix import paths

## 5.0.0

### Major Changes

- b86423c: Drop support for Node 16 and 18

### Minor Changes

- 94935ea: Replace jest-get-type with native type checking
- 2483bcc: Add Minor: Add toIncludeSamePartialMembers
- deb17c6: Add toChange, toChangeBy, and toChangeTo matchers
- b2c1bd4: Switch to TypeScript
- 50e6a8a: Support custom equality testers

### Patch Changes

- 3f47e14: Fix toBeInRange wording
- Dependency Updates

## 4.0.2

### Patch Changes

- 1f88101: Mark 2nd param of toHaveBeenCalledBefore and toHaveBeenCalledAfter optional

## 4.0.1

### Patch Changes

- bad7056: Fix `toHaveBeenCalledExactlyOnceWith` typings
- 1609897: Remove problematic Vitest types

## 4.0.0

### Major Changes

- ab20845: Rename toHaveBeenCalledOnceWith to toHaveBeenCalledExactlyOnceWith

### Minor Changes

- 5b80ca8: support vitest 0.31.0

### Patch Changes

- ab20845: Make CustomMatchers extend Record to fix a TypeScript error
- ab20845: Fix toHaveBeenCalledOnceWith messages
- ab20845: Change unknown to any in toHaveBeenCalledBefore and toHaveBeenCalledAfter

## 3.2.4

### Patch Changes

- 0b07513: Support varargs in toHaveBeenCalledOnceWith (#557)
