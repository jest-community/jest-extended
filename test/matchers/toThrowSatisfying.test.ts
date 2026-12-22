import { matcherHint, printExpected, printReceived } from 'jest-matcher-utils';
import * as matcher from 'src/matchers/toThrowSatisfying';
import type { MatcherContext } from 'src/utils';

const { toThrowSatisfying } = matcher;

expect.extend(matcher);

const context = {
  utils: { matcherHint, printExpected, printReceived },
} as MatcherContext;
const rejectsContext = {
  ...context,
  promise: 'rejects',
} as MatcherContext;

class ExecutionError extends Error {
  exitCode: number;
  failedCommand: string;

  constructor(message: string, exitCode: number, failedCommand: string) {
    super(message);
    this.name = 'ExecutionError';
    this.exitCode = exitCode;
    this.failedCommand = failedCommand;
  }
}

describe('.toThrowSatisfying', () => {
  test('fails when callback function is not provided', () => {
    // @ts-expect-error testing invalid input
    const { pass, message } = toThrowSatisfying.call(context);
    expect(pass).toBe(false);
    expect(message()).toMatchSnapshot();
  });

  test('fails when received value is not a function', () => {
    const { pass, message } = toThrowSatisfying.call(
      context,
      // @ts-expect-error testing invalid input
      2,
      () => true,
    );
    expect(pass).toBe(false);
    expect(message()).toMatchSnapshot();
  });

  test('fails when predicate is not provided', () => {
    const callback = () => {
      throw new Error('boom');
    };
    // @ts-expect-error testing invalid input
    const { pass, message } = toThrowSatisfying.call(context, callback);
    expect(pass).toBe(false);
    expect(message()).toMatchSnapshot();
  });

  test('fails when predicate is neither a function nor an asymmetric matcher', () => {
    const callback = () => {
      throw new Error('boom');
    };
    // @ts-expect-error testing invalid input
    expect(() => expect(callback).toThrowSatisfying('not a function')).toThrow(
      'Expected predicate to be a function or asymmetric matcher but instead "not a function" was found',
    );
    // @ts-expect-error testing invalid input
    expect(() => expect(callback).toThrowSatisfying(null)).toThrow(
      'Expected predicate to be a function or asymmetric matcher but instead "null" was found',
    );
    // @ts-expect-error testing invalid input
    expect(() => expect(callback).toThrowSatisfying({})).toThrow(
      'Expected predicate to be a function or asymmetric matcher but instead "[object Object]" was found',
    );
  });

  test('fails when callback does not throw', () => {
    const isError = (err: unknown) => err instanceof Error;
    expect(() => expect(() => {}).toThrowSatisfying(isError)).toThrowErrorMatchingSnapshot();
  });

  test('passes when thrown error satisfies predicate function', () => {
    expect(() => {
      throw new ExecutionError('Command failed', 127, 'missing-bin');
    }).toThrowSatisfying(
      (err): err is ExecutionError =>
        err instanceof ExecutionError && err.exitCode === 127 && err.failedCommand === 'missing-bin',
    );
  });

  test('passes when thrown error satisfies asymmetric matcher', () => {
    expect(() => {
      throw new ExecutionError('Command failed', 1, 'git push');
    }).toThrowSatisfying(expect.objectContaining({ exitCode: 1, failedCommand: 'git push' }));

    expect(() => {
      throw new TypeError('bad arg');
    }).toThrowSatisfying(expect.any(TypeError));
  });

  test('passes when callback throws falsy values that satisfy predicate', () => {
    expect(() => {
      throw null;
    }).toThrowSatisfying(err => err === null);

    expect(() => {
      throw 0;
    }).toThrowSatisfying(err => err === 0);

    expect(() => {
      throw '';
    }).toThrowSatisfying(err => err === '');

    expect(() => {
      throw undefined;
    }).toThrowSatisfying(err => err === undefined);
  });

  test('fails when thrown error does not satisfy predicate function', () => {
    const hasExitCode0 = (err: ExecutionError) => err.exitCode === 0;
    expect(() =>
      expect(() => {
        throw new ExecutionError('Command failed', 1, 'git push');
      }).toThrowSatisfying(hasExitCode0),
    ).toThrowErrorMatchingSnapshot();
  });

  test('fails when thrown error does not satisfy asymmetric matcher', () => {
    expect(() =>
      expect(() => {
        throw new ExecutionError('Command failed', 1, 'git push');
      }).toThrowSatisfying(expect.objectContaining({ exitCode: 2 })),
    ).toThrow(/Expected thrown error to satisfy:[\s\S]*ObjectContaining[\s\S]*exitCode[\s\S]*Thrown:/);
  });

  test('works as an asymmetric matcher', () => {
    const fn = () => {
      throw new ExecutionError('Command failed', 2, 'npm test');
    };
    expect({ fn }).toEqual({
      fn: expect.toThrowSatisfying((err: ExecutionError) => err.exitCode === 2),
    });
    expect({ fn }).toEqual({
      fn: expect.not.toThrowSatisfying((err: ExecutionError) => err.exitCode === 99),
    });
  });

  describe('Async', () => {
    test('passes on rejects when rejected error satisfies predicate', async () => {
      await expect(
        Promise.reject(new ExecutionError('Command failed', 1, 'deploy')),
      ).rejects.toThrowSatisfying<ExecutionError>(
        err => err instanceof ExecutionError && err.exitCode === 1 && err.failedCommand === 'deploy',
      );
    });

    test('passes on rejects when rejected error satisfies asymmetric matcher', async () => {
      await expect(Promise.reject(new ExecutionError('Command failed', 1, 'deploy'))).rejects.toThrowSatisfying(
        expect.objectContaining({ exitCode: 1, failedCommand: 'deploy' }),
      );
    });

    test('passes on rejects with falsy rejection reason', async () => {
      await expect(Promise.reject(null)).rejects.toThrowSatisfying(err => err === null);
      await expect(Promise.reject(undefined)).rejects.toThrowSatisfying(err => err === undefined);
    });

    test('fails on rejects when rejected error does not satisfy predicate', async () => {
      const hasExitCode0 = (err: ExecutionError) => err.exitCode === 0;
      await expect(
        expect(Promise.reject(new ExecutionError('Command failed', 1, 'deploy'))).rejects.toThrowSatisfying(
          hasExitCode0,
        ),
      ).rejects.toThrowErrorMatchingSnapshot();
    });

    test('fails on rejects when predicate is invalid', () => {
      const { pass, message } = toThrowSatisfying.call(
        rejectsContext,
        // @ts-expect-error testing invalid input
        new Error('boom'),
        'not a predicate',
      );
      expect(pass).toBe(false);
      expect(message()).toMatchSnapshot();
    });

    test('fails on rejects with resolved promise', async () => {
      await expect(expect(Promise.resolve('ok')).rejects.toThrowSatisfying(() => true)).rejects.toThrow(
        /Received promise resolved instead of rejected/,
      );
    });
  });
});

describe('.not.toThrowSatisfying', () => {
  test('passes when callback does not throw', () => {
    expect(() => {}).not.toThrowSatisfying(() => true);
  });

  test('passes when thrown error does not satisfy predicate', () => {
    expect(() => {
      throw new ExecutionError('Command failed', 1, 'git push');
    }).not.toThrowSatisfying((err: ExecutionError) => err.exitCode === 0);
  });

  test('passes when thrown error does not satisfy asymmetric matcher', () => {
    expect(() => {
      throw new ExecutionError('Command failed', 1, 'git push');
    }).not.toThrowSatisfying(expect.objectContaining({ exitCode: 2 }));
  });

  test('fails when thrown error satisfies predicate', () => {
    const hasExitCode1 = (err: ExecutionError) => err.exitCode === 1;
    expect(() =>
      expect(() => {
        throw new ExecutionError('Command failed', 1, 'git push');
      }).not.toThrowSatisfying(hasExitCode1),
    ).toThrowErrorMatchingSnapshot();
  });

  describe('Async', () => {
    test('passes on rejects when rejected error does not satisfy predicate', async () => {
      await expect(Promise.reject(new ExecutionError('Command failed', 1, 'deploy'))).rejects.not.toThrowSatisfying(
        (err: ExecutionError) => err.exitCode === 0,
      );
    });

    test('fails on rejects when rejected error satisfies predicate', async () => {
      const hasExitCode1 = (err: ExecutionError) => err.exitCode === 1;
      await expect(
        expect(Promise.reject(new ExecutionError('Command failed', 1, 'deploy'))).rejects.not.toThrowSatisfying(
          hasExitCode1,
        ),
      ).rejects.toThrowErrorMatchingSnapshot();
    });

    test('passes on resolved promise', async () => {
      await expect(Promise.resolve()).resolves.not.toThrowSatisfying(() => true);
    });
  });
});
