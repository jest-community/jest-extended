import type { AsymmetricMatcher, MatcherContext } from 'src/utils';
import { isAsymmetricMatcher } from 'src/utils';

export function toSatisfyAll<E = unknown>(
  this: MatcherContext,
  actual: unknown,
  expected: ((x: E) => boolean) | AsymmetricMatcher,
) {
  const { printReceived, printExpected, matcherHint } = this.utils;

  if (typeof expected !== 'function' && !isAsymmetricMatcher(expected)) {
    return {
      pass: false,
      message: () =>
        matcherHint('.toSatisfyAll') +
        '\n\n' +
        `Expected predicate to be a function or asymmetric matcher but instead "${expected}" was found`,
    };
  }

  const predicate = typeof expected === 'function' ? expected : (item: E) => expected.asymmetricMatch(item);
  const pass = Array.isArray(actual) && actual.every(predicate);

  return {
    pass,
    message: () => {
      if (pass) {
        return (
          matcherHint('.not.toSatisfyAll') +
          '\n\n' +
          'Expected array to not satisfy predicate for all values:\n' +
          `  ${printExpected(expected)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`
        );
      }

      let failedOnMessage = '';
      if (Array.isArray(actual)) {
        const failedOn = actual.filter(item => !predicate(item));
        failedOnMessage = `\nFailed on:\n  ${printReceived(failedOn.length === 1 ? failedOn[0] : failedOn)}`;
      }

      return (
        matcherHint('.toSatisfyAll') +
        '\n\n' +
        'Expected array to satisfy predicate for all values:\n' +
        `  ${printExpected(expected)}\n` +
        'Received:\n' +
        `  ${printReceived(actual)}` +
        failedOnMessage
      );
    },
  };
}
