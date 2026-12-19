# AGENTS.md

Repository-specific guidance for coding agents working in `jest-extended`. For new-matcher scope rules, hard requirements, and the `0–10` evaluation rubric, read [CONTRIBUTING.md](./CONTRIBUTING.md#matcher-inclusion-criteria) rather than duplicating them here.

## Architecture & Entry Points

- **Published entry points** (all listed in `package.json` `"files"`):
  - `jest-extended` (`src/index.ts` → `dist/index.js`, types in `types/index.d.ts`): exports all matchers as an object for `expect.extend(matchers)`.
  - `jest-extended/all` (`all.js` → `dist/all/index.js`, types in `all.d.ts`): auto-registers all matchers onto global `expect`. `all.d.ts` uses `/// <reference path="./types/index.d.ts" />` + `export {}` so declaration merging loads cleanly under strict module resolution.
  - `jest-extended/vitest` (`vitest.js` → `dist/vitest.js`, source in `src/vitest.ts`, types in `vitest.d.ts` + `vitest.d.mts`): exports matchers compatible with Vitest 5 (omits `fail`, `toBeOneOf`, `toSatisfy`, `toHaveBeenCalledBefore`, and `toHaveBeenCalledAfter`, which either conflict with Vitest built-ins or depend on Jest mock internals).
- **Runtime dependencies**: Only `jest-diff` and `jest-matcher-utils` belong in `dependencies`. Do not add third-party runtime or format-validation packages.
- **TypeScript-only `src/` and `test/`**: CI fails if any `.js` file exists inside `src/` or `test/`.

## Build, Test & Verification

Run commands via `corepack yarn ...` if `yarn` is not directly on `PATH`. In a new worktree, run `corepack yarn install --immutable` first so Husky hooks and `./dist/*` imports resolve.

- `yarn build`: Cleans `dist/` and compiles with **TypeScript 7** (`@typescript/native` + `tsc-alias`). Always run `yarn build` **before** `yarn lint` or `yarn test:vitest`, because ESLint's `import/no-unresolved` rule checks `./dist/all` and `./dist/vitest` from root `all.js` / `vitest.js`.
- `yarn typecheck`: Runs TypeScript 7 (`tsc --noEmit`).
- **Dual TypeScript setup (TS 7 + TS 6)**: `typescript` aliases `@typescript/typescript6` (`yarn tsc6`) to supply the JavaScript Compiler API needed by `ts-jest`, ESLint, and CI's standalone imported-matcher type checks:
  ```sh
  yarn tsc6 --ignoreConfig --noEmit --strict --target es2022 --module nodenext --types node examples/typescript/imported/modern.ts
  yarn tsc6 --ignoreConfig --noEmit --strict --target es2022 --module nodenext --types node examples/typescript/imported/jest27.ts
  ```
- `yarn test` / `yarn test:coverage`: Jest enforces **100% global coverage** across branches, functions, lines, and statements. Every new guard or branch in `src/` must be covered.
  - Snapshots serialize ANSI color codes via `jest-serializer-ansi-escapes` (`--color=true`). When running Jest directly (especially on Windows), pass `--color=true` or set `FORCE_COLOR=1` before diagnosing snapshot diffs.
- `yarn test:vitest`: Packs the tarball into a temporary consumer project and verifies ESM + CJS loading, `Bundler` + `NodeNext` `tsc --noEmit`, negative `@ts-expect-error` checks without Jest ambient types, and Vitest 5 runtime execution.

## Matcher Implementation Conventions & Pitfalls

- **`this: MatcherContext` typing (`src/utils/index.ts`)**: Type matcher functions explicitly with `this: MatcherContext` rather than adding `@ts-expect-error` suppressions. Only add properties to `MatcherContext` / `MatcherUtils` that `jest-extended` actually uses so declarations stay decoupled from internal Jest churn across Jest 27–30 and Vitest.
- **Lazy failure messages**: `message` in `{ pass, message: () => ... }` must always be a thunk (`() => string`) so diff/formatting work only runs on assertion failure.
- **`.not` symmetry & strict input validation**:
  - Remember Jest's `.not` simply flips `pass`. Verify both passing and `.not` behavior on invalid receiver types (`null`, `undefined`, primitives, wrong collection types).
  - Do **not** coerce inputs in numeric matchers (`Number(x)` or unary `+x` — unary `+` throws `TypeError` on `BigInt` and coerces `""`, `null`, and `false` to `0`). Check `typeof actual === 'number' || typeof actual === 'bigint'` explicitly, and write positive range bounds (`val >= min && val < max`) so `NaN` evaluates to `false`.
  - When a matcher fails due to an invalid receiver type (e.g. `expect(42).toContainAllKeys(['a'])`), print the **raw `actual` value** (`42`) in the failure message rather than a coerced fallback like `[]`.
- **Nullish & own-property safety**: Prefer explicit `actual === null || actual === undefined` checks, and use `Object.hasOwn(obj, key)` rather than `obj.hasOwnProperty(key)` (which breaks on `Object.create(null)` or shadowed `hasOwnProperty`).
- **Deep equality & iterables**: When delegating to `this.equals`, pass `[...(this.customTesters ?? []), this.utils.iterableEquality]` so `Map`, `Set`, and nested asymmetric matchers compare accurately.
- **Strings, regexes & sparse arrays**:
  - Escape literal substrings before constructing `new RegExp(...)` unless regex semantics are part of the documented contract, and never put the `/g` flag on module-level regexes used with `.test()`.
  - Do not use `array.find(...) !== undefined` to check membership/predicates when `undefined` or sparse array holes are possible; use `findIndex` or index checks (`i in array`).
- **No deferred `this.dontThrow()` matchers**: `fail()` throws synchronously (`: never`). Avoid `this.dontThrow()` / `suppressedErrors` because Jest misattributes suppressed errors under `test.concurrent` and `test.failing`.

## TypeScript Declarations

When adding, removing, or changing a matcher signature, keep all declaration surfaces synchronized:

1. `types/matchers.d.ts`: Shared `CustomMatchers<R, Mock>` interface. Write explicit generic method signatures (never derive generic matchers via `Parameters<...>`, which erases generic type parameters).
2. `types/index.d.ts`: Module declaration (`export = matchers`) augmenting **both** `global.jest` (`Matchers<R>`, `Expect`, `InverseAsymmetricMatchers`) **and** `declare module 'expect'` (`Matchers`, `AsymmetricMatchers`) for `@jest/globals` (`injectGlobals: false`).
3. `vitest.d.mts` & `src/vitest.ts`: Vitest's ESM declarations **must** be augmented in an ESM `.d.mts` file (`vitest.d.mts`); plain `.d.ts` appears to work under `moduleResolution: "Bundler"` but fails under `"NodeNext"`.

For unfamiliar TypeScript or runner integrations (e.g. Vitest, `@jest/globals`, ESM), validate behavior in `examples/` or a minimal disposable consumer project rather than relying on `.d.ts` inspection alone. In Jest tests with heterogeneous `test.each` inputs, cast `([...values] as unknown[]).map(v => [v])` to avoid tuple-union inference errors.

## Changesets, PRs & Maintainer Workflow

- **Changeset requirement (`.github/workflows/changeset.yaml`)**:
  - Any PR changing runtime behavior, public types, exports, or package metadata must add a `.changeset/*.md` file (`patch`, `minor`, or `major`). Include clear migration examples when rejecting previously accepted inputs (`major`) or changing documented workarounds.
  - Check `git diff` / `.changeset/` before adding a changeset so existing PR changesets are not duplicated.
  - Documentation-only, CI, and internal maintenance PRs use the `no-changeset` GitHub label instead of a changeset file.
- **Git & PR collaboration**:
  - Stage only intended paths (`git add <files>`).
  - When updating a contributor's fork PR (`maintainerCanModify: true`), GitHub's Contents API returns `403`; fetch the PR head locally, merge `main` (prefer `git merge` over force-pushing onto contributor branches unless asked to rebase), push a normal commit, and verify the live PR diff.
  - **Never merge a PR, close an issue, or post public GitHub comments unless the user explicitly asks you to.** When triaging or reviewing, engage the user's stated concerns/tradeoffs directly and show proposed closing/review comments for confirmation first.
- **Documentation previews**: Vercel auto-deploys `main` and `next` only; PR previews are triggered manually by maintainers.
