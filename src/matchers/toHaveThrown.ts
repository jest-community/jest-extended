import type { ErrorConstructorLike, MatcherContext } from 'src/utils';
import { isError, isInstanceOfError, isJestMockOrSpy, isRegExp, testMessage } from 'src/utils';

const getErrorMessage = (value: unknown): string => {
  if (value !== null && value !== undefined && typeof (value as { message?: unknown }).message === 'string') {
    return (value as { message: string }).message;
  }
  return String(value);
};

const matchesExpected = (
  thrown: unknown,
  expected: unknown,
  equals: MatcherContext['equals'],
  equalityTesters: unknown[],
): boolean => {
  if (typeof expected === 'function') {
    return isInstanceOfError(thrown, expected as ErrorConstructorLike);
  }
  if (typeof expected === 'string') {
    return getErrorMessage(thrown).includes(expected);
  }
  if (isRegExp(expected)) {
    return testMessage(expected, getErrorMessage(thrown));
  }
  if (isError(expected)) {
    return (
      isInstanceOfError(thrown, expected.constructor as ErrorConstructorLike) &&
      (thrown as Error).message === expected.message &&
      (!('cause' in expected) || equals((thrown as Error).cause, expected.cause, equalityTesters))
    );
  }
  return equals(thrown, expected, equalityTesters);
};

const formatThrownValues = (values: unknown[], printReceived: (value: unknown) => string): string =>
  values.map(value => `  ${printReceived(value)}`).join('\n');

/**
 * Use `.toHaveThrown` when checking if a `Mock` threw an error.
 */
export function toHaveThrown(this: MatcherContext, received: unknown, expected?: unknown) {
  const { printReceived, printExpected, printWithType, matcherHint } = this.utils;
  const hasExpected = expected !== undefined;

  if (!isJestMockOrSpy(received)) {
    return {
      pass: false,
      message: () =>
        matcherHint('.toHaveThrown', 'received', hasExpected ? 'expected' : '') +
        '\n\n' +
        `Matcher error: ${printReceived('received')} must be a mock or spy function` +
        '\n\n' +
        printWithType('Received', received, printReceived),
    };
  }

  const thrownValues = received.mock.results.filter(result => result.type === 'throw').map(result => result.value);
  const equalityTesters = [...(this.customTesters ?? []), this.utils.iterableEquality];
  const pass = hasExpected
    ? thrownValues.some(thrown => matchesExpected(thrown, expected, this.equals, equalityTesters))
    : thrownValues.length > 0;

  return {
    pass,
    message: () => {
      if (!hasExpected) {
        return pass
          ? matcherHint('.not.toHaveThrown', 'received', '') +
              '\n\n' +
              'Expected mock function not to have thrown, but it threw:\n' +
              formatThrownValues(thrownValues, printReceived)
          : matcherHint('.toHaveThrown', 'received', '') +
              '\n\n' +
              'Expected mock function to have thrown, but it did not throw.';
      }

      if (pass) {
        return (
          matcherHint('.not.toHaveThrown', 'received', 'expected') +
          '\n\n' +
          'Expected mock function not to have thrown:\n' +
          `  ${printExpected(expected)}\n` +
          'Received thrown values:\n' +
          formatThrownValues(thrownValues, printReceived)
        );
      }

      return (
        matcherHint('.toHaveThrown', 'received', 'expected') +
        '\n\n' +
        'Expected mock function to have thrown:\n' +
        `  ${printExpected(expected)}\n` +
        (thrownValues.length > 0
          ? 'Received thrown values:\n' + formatThrownValues(thrownValues, printReceived)
          : 'But it did not throw.')
      );
    },
    actual: received,
  };
}
