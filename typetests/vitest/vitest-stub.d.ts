declare module 'vitest' {
  // Intentionally empty so Matchers<R, T> contains only matchers augmented by jest-extended/vitest.
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type, @typescript-eslint/no-unused-vars
  export interface Matchers<R = any, T = any> {}

  export interface PromisifyAssertion<T = any> extends Matchers<Promise<void>, T> {
    not: PromisifyAssertion<T>;
  }

  export interface Assertion<T = any> extends Matchers<void, T> {
    not: Assertion<T>;
    resolves: PromisifyAssertion<Awaited<T>>;
    rejects: PromisifyAssertion<any>;
  }

  export interface ExpectStatic extends Matchers<any> {
    <T>(actual: T): Assertion<T>;
    not: Matchers<any>;
    extend(matchers: Record<string, any>): void;
  }

  export const expect: ExpectStatic;
}
