# AGENTS.md

Repository-specific guidance for coding agents working in `jest-extended`. For new-matcher scope rules, hard requirements, format-validator exclusion rationale, and the `0–10` evaluation rubric, read [CONTRIBUTING.md](./CONTRIBUTING.md#matcher-inclusion-criteria) (including [`#why-exclude-format-and-protocol-validators`](./CONTRIBUTING.md#why-exclude-format-and-protocol-validators)) rather than duplicating them here.

## Architecture & Entry Points

- **Published entry points** (all listed in `package.json` `"files"`):
  - `jest-extended` (`src/index.ts` → `dist/index.js`, types in `types/index.d.ts`): exports all matchers as an object for `expect.extend(matchers)`.
  - `jest-extended/all` (`all.js` → `dist/all/index.js`, types in `all.d.ts`): auto-registers all matchers onto global `expect`. `all.d.ts` uses `/// <reference path="./types/index.d.ts" />` + `export {}` so declaration merging loads cleanly under strict module resolution.
  - `jest-extended/jest-globals` (`jest-globals.js` → `dist/jest-globals/index.js`, types in `jest-globals.d.ts`): auto-registers all matchers onto `@jest/globals`'s `expect` and augments `declare module 'expect'` **without** polluting global scope (`declare global { namespace jest }`).
  - `jest-extended/vitest` (`vitest.js` → `dist/vitest.js`, source in `src/vitest.ts`, types in `vitest.d.ts` + `vitest.d.mts`): exports matchers compatible with Vitest 5 (omits `fail`, `toBeOneOf`, `toSatisfy`, `toHaveBeenCalledBefore`, and `toHaveBeenCalledAfter`, which either conflict with Vitest built-ins or depend on Jest mock internals; `vitest.d.mts` also overrides `toResolve`/`toReject` to return `Promise<void>`).
- **Runtime dependencies**: Only `jest-diff` and `jest-matcher-utils` belong in `dependencies`. Do not add third-party runtime or format-validation packages.
- **TypeScript-only `src/` and `test/`**: CI fails if any `.js` file exists inside `src/` or `test/`. All text files use LF line endings (`.gitattributes`).

## Build, Test & Verification

Run commands via `corepack yarn ...` if `yarn` is not directly on `PATH`. In a new worktree, run `corepack yarn install --immutable` first so Husky hooks and `./dist/*` imports resolve.

- `yarn generate:types`: Runs `scripts/generate-types.cjs` to regenerate `types/matchers.d.ts` from `src/matchers/*.ts`. CI verifies freshness with `git diff --exit-code types/matchers.d.ts`.
- `yarn build`: Runs `yarn clean && yarn generate:types && tsc && tsc-alias` using **TypeScript 7** (`@typescript/native`). Always run `yarn build` **before** `yarn lint`, `yarn test:types`, `yarn test:vitest`, or `yarn bench` / `yarn bench:check` so `types/matchers.d.ts` and `./dist/*` imports (`all.js`, `jest-globals.js`, `vitest.js`) are up to date.
- `yarn typecheck`: Runs TypeScript 7 (`tsc --noEmit`).
- **Dual TypeScript setup (TS 7 + TS 6)**: `typescript` aliases `@typescript/typescript6` (`yarn tsc6`) to supply the JavaScript Compiler API needed by `ts-jest`, ESLint, `tstyche`, `scripts/generate-types.cjs`, and CI's standalone imported-matcher type checks (`examples/typescript/imported/modern.ts`, `jest27.ts`, `jest-globals.ts`).
- `yarn test:types`: Runs `scripts/check-typetests-coverage.cjs` (AST check verifying every matcher exported by `src/matchers/index.ts` is exercised in `typetests/**/*.tst.ts` with arity-aware optional/rest parameter coverage) followed by `tstyche` across isolated suites (`global/`, `all/`, `imported/`, `jest-globals/`, `vitest/`, `exhaustiveness/`, and `no-shadowing/`).
- `yarn test` / `yarn test:coverage`: Jest enforces **100% global coverage** across branches, functions, lines, and statements. Every new guard or branch in `src/` must be covered.
  - Snapshots serialize ANSI color codes via `jest-serializer-ansi-escapes` (`--color=true`). When running Jest directly (especially on Windows), pass `--color=true` or set `FORCE_COLOR=1` before diagnosing snapshot diffs.
- `yarn test:vitest`: Packs the tarball into a temporary consumer project and verifies ESM + CJS loading, `Bundler` + `NodeNext` `tsc --noEmit`, negative `@ts-expect-error` checks without Jest ambient types, and Vitest 5 runtime execution.
- `yarn bench` / `yarn bench:check`: Runs the zero-dependency matcher benchmark suite (`benchmarks/cases.mjs`, `benchmarks/run.mjs`). CI's `lint` job runs `yarn bench:check` to enforce that every exported matcher has a benchmark case (and no stale cases exist), and `.github/workflows/benchmark.yaml` runs interleaved A/B regression checks on PRs touching `src/**` or `benchmarks/**`.
- **Jest 27/28 compatibility**: Jest 27 does not include `.mjs` in default `moduleFileExtensions` (see `examples/esm/jest.config.mjs`), and Jest 28 has `@jest/globals` type differences to watch when touching `src/jest-globals/`.

## Matcher Implementation Conventions & Pitfalls

- **`this: MatcherContext` & shared helpers (`src/utils/index.ts`)**:
  - Type matcher functions explicitly with `this: MatcherContext` rather than adding `@ts-expect-error` suppressions. Only add properties to `MatcherContext` / `MatcherUtils` that `jest-extended` actually uses so declarations stay decoupled from internal Jest churn across Jest 27–30 and Vitest.
  - Reuse shared utilities instead of ad-hoc checks: `isObject` (`[object Object]`) across object matchers, `toArray` / `NonStringIterable` for iterable member matchers (explicitly rejecting `string` and `new String()`), `isAsymmetricMatcher` / `AsymmetricMatcher` for predicate matchers (`toSatisfy*`, `toThrowSatisfying`), `isJestMockOrSpy` / `JestMockOrSpy` (including `mock.results`) for mock matchers, `containsEntry` for direct own-property + `equals` lookups, `areAllPrimitives` / `toSameValueKey` for primitive `Set`/`Map` fast paths, and `testMessage` for caller-supplied `RegExp`s.
  - Keep strict `JestMockOrSpy` / `Mock` compile-time typing on mock matchers rather than relaxing to `unknown` (`jest.mocked(fn)` is the standard Jest fix for callers).
- **Lazy, consistent failure messages**: `message` in `{ pass, message: () => ... }` must always be a thunk (`() => string`) so diff/formatting work only runs on assertion failure. Always pass expected values to `printExpected` and actual values to `printReceived`.
- **`.not` symmetry & strict input validation**:
  - Remember Jest's `.not` simply flips `pass`. Verify both passing and `.not` behavior on invalid receiver types (`null`, `undefined`, primitives, wrong collection types).
  - Do **not** coerce inputs in numeric matchers (`Number(x)` or unary `+x` — unary `+` throws `TypeError` on `BigInt` and coerces `""`, `null`, and `false` to `0`). Check `typeof actual === 'number' || typeof actual === 'bigint'` explicitly, and write positive range bounds (`val >= min && val < max`) so `NaN` evaluates to `false`.
  - When a matcher fails due to an invalid receiver type (e.g. `expect(42).toContainAllKeys(['a'])`), print the **raw `actual` value** (`42`) in the failure message rather than a coerced fallback like `[]`.
- **Nullish & own-property safety**: Prefer explicit `actual === null || actual === undefined` checks, and use `Object.hasOwn(obj, key)` rather than `obj.hasOwnProperty(key)` (which breaks on `Object.create(null)` or shadowed `hasOwnProperty`).
- **Deep equality, iterables & performance fast paths**:
  - When delegating to `this.equals`, pass `[...(this.customTesters ?? []), this.utils.iterableEquality]` so `Map`, `Set`, and nested asymmetric matchers compare accurately.
  - When adding `Set`/`Map` fast paths, guard against `this.customTesters?.length`, asymmetric matchers (`isAsymmetricMatcher`), and `Object.is` vs. `SameValueZero` (`-0` vs `+0` and `NaN`) — use `areAllPrimitives` and `toSameValueKey` from `src/utils/index.ts` so optimizations never silently change semantics.
- **Strings, regexes & sparse arrays**:
  - Escape literal substrings before constructing `new RegExp(...)` unless regex semantics are part of the documented contract, never put the `/g` flag on module-level regexes used with `.test()`, and use `testMessage(pattern, str)` from `src/utils/index.ts` when testing caller-supplied `RegExp`s so stateful `/g`/`/y` patterns keep their `lastIndex` intact.
  - Do not use `array.find(...) !== undefined` to check membership/predicates when `undefined` or sparse array holes are possible; use `findIndex` or index checks (`i in array`).
- **No deferred `this.dontThrow()` matchers**: `fail()` throws synchronously (`: never`). Avoid `this.dontThrow()` / `suppressedErrors` because Jest misattributes suppressed errors under `test.concurrent` and `test.failing`.

## TypeScript Declarations & Type Generation

- **`types/matchers.d.ts` is auto-generated** from `src/matchers/*.ts` by `scripts/generate-types.cjs` — **do not edit it manually**. Run `yarn generate:types` (or `yarn build`) and commit the regenerated file.
- **Source requirements for type generation**:
  - Export each matcher as `export function <name>(this: MatcherContext, ...)` (not `export const` arrow functions); if TypeScript overload signatures exist, the generator emits the overloads.
  - Every parameter after `actual` must be a plain identifier (no destructuring) with an explicit type annotation; `JestMockOrSpy` is automatically rewritten to the generic `Mock` parameter.
  - Place a concise **prose-only** JSDoc comment above the exported matcher function (avoid redundant `@param {Type}` tags) — the generator copies it into `types/matchers.d.ts`.
  - Shared types emitted into `types/matchers.d.ts` (`AsymmetricMatcher`, `NonStringIterable`) are extracted from `src/utils/index.ts` via `SHARED_TYPE_NAMES` in `scripts/generate-types.cjs`.
- **Declaration consumers**:
  - `types/index.d.ts`: Module declaration (`export = matchers`) deriving `global.jest` (`Matchers<R>`, `Expect`, `InverseAsymmetricMatchers`) and `declare module 'expect'` (`Matchers`, `AsymmetricMatchers`) from `types/matchers.d.ts` (overriding only `fail`, `toResolve`, and `toReject`).
  - `jest-globals.d.ts`: Augments `declare module 'expect'` only (no `declare global`).
  - `vitest.d.mts` & `src/vitest.ts`: Vitest's ESM declarations **must** be augmented in an ESM `.d.mts` file (`vitest.d.mts`); plain `.d.ts` appears to work under `moduleResolution: "Bundler"` but fails under `"NodeNext"`. Update `vitest.d.mts` if excluding a matcher from Vitest.
- **Type tests**: Add or update cases in `typetests/` whenever adding, removing, or changing a matcher signature (covering optional/rest parameter arities for `scripts/check-typetests-coverage.cjs`) and run `yarn test:types`. In Jest tests with heterogeneous `test.each` inputs, cast `([...values] as unknown[]).map(v => [v])` to avoid tuple-union inference errors.

## Changesets, PRs & Maintainer Workflow

- **Changeset requirement (`.github/workflows/changeset.yaml`)**:
  - Any PR changing runtime behavior, public types, exports, or package metadata must add a `.changeset/*.md` file (`patch`, `minor`, or `major`). Include clear migration examples when rejecting previously accepted inputs (`major`) or changing documented workarounds.
  - Check `git diff` / `.changeset/` before adding a changeset so existing PR changesets are not duplicated.
  - Documentation-only, CI, and internal maintenance PRs use the `no-changeset` GitHub label instead of a changeset file (Dependabot and Renovate auto-apply `no-changeset`).
- **Git & PR collaboration**:
  - Stage only intended paths (`git add <files>`).
  - When updating a contributor's fork PR (`maintainerCanModify: true`), GitHub's Contents API returns `403`; fetch the PR head locally, merge `main` (prefer `git merge` over force-pushing onto contributor branches unless asked to rebase), push a normal commit, and verify the live PR diff.
  - **Never merge a PR, close an issue, or post public GitHub comments unless the user explicitly asks you to.** When triaging or reviewing, engage the user's stated concerns/tradeoffs directly and show proposed closing/review comments for confirmation first.
  - On Windows PowerShell 5.1, pass GitHub comment bodies via `--body-file` (UTF-8) or plain ASCII to avoid UTF-8 character mangling.
- **CI & documentation previews**:
  - Vercel auto-deploys `main` and `next` only; PR previews are triggered manually by maintainers.
  - `Test on macOS-latest using Node.js LTS` occasionally cancels transiently with `0` executed steps — verify whether any step ran before diagnosing a code failure.
