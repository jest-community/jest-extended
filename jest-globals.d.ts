import type { CustomMatchers as BaseCustomMatchers } from './types/matchers';

interface JestMockOrSpy {
  mock: {
    calls: unknown[][];
    invocationCallOrder: number[];
  };
}

type JestExtendedMatcherMethods<R> = BaseCustomMatchers<R, JestMockOrSpy>;

declare module 'expect' {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  interface Matchers<R extends void | Promise<void>> extends JestExtendedMatcherMethods<R> {}

  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  interface AsymmetricMatchers extends JestExtendedMatcherMethods<any> {}
}

export {};
