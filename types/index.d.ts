import type { CustomMatchers as BaseCustomMatchers } from './matchers';

interface JestMockOrSpy {
  mock: {
    calls: unknown[][];
    invocationCallOrder: number[];
  };
}

type JestExtendedMatcherMethods<R> = BaseCustomMatchers<R, JestMockOrSpy>;
type JestGlobalMatcherMethods<R> = Omit<JestExtendedMatcherMethods<R>, 'fail' | 'toReject' | 'toResolve'> & {
  /**
   * Failing assertion.
   */
  fail(message: string): never;

  /**
   * Use `.toResolve` when checking if a promise resolves.
   */
  toResolve(): Promise<R>;

  /**
   * Use `.toReject` when checking if a promise rejects.
   */
  toReject(): Promise<R>;
};
interface CustomMatchers<R> extends JestExtendedMatcherMethods<R>, Record<string, any> {}

type MatchersWithNegation<R> = JestExtendedMatcherMethods<R> & { not: JestExtendedMatcherMethods<R> };

declare global {
  namespace jest {
    // noinspection JSUnusedGlobalSymbols
    // eslint-disable-next-line @typescript-eslint/no-empty-object-type
    interface Matchers<R> extends JestGlobalMatcherMethods<R> {}

    // noinspection JSUnusedGlobalSymbols
    // eslint-disable-next-line @typescript-eslint/no-empty-object-type
    interface Expect extends CustomMatchers<any> {}

    // noinspection JSUnusedGlobalSymbols
    // eslint-disable-next-line @typescript-eslint/no-empty-object-type
    interface InverseAsymmetricMatchers extends JestExtendedMatcherMethods<any> {}
  }
}

declare module 'expect' {
  // noinspection JSUnusedGlobalSymbols
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  interface Matchers<R extends void | Promise<void>> extends JestExtendedMatcherMethods<R> {}

  // noinspection JSUnusedGlobalSymbols
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  interface AsymmetricMatchers extends JestExtendedMatcherMethods<any> {}
}

declare const matchers: CustomMatchers<any>;

declare namespace matchers {
  type Jest27Expect<Expect extends (actual: unknown) => unknown> = ((actual: unknown) => ReturnType<Expect> &
    MatchersWithNegation<void> & {
      resolves: MatchersWithNegation<Promise<void>>;
      rejects: MatchersWithNegation<Promise<void>>;
    }) &
    Expect &
    MatchersWithNegation<any>;
}

export = matchers;
