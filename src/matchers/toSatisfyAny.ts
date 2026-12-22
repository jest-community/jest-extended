import type { AsymmetricMatcher, MatcherContext } from 'src/utils';
import { isAsymmetricMatcher } from 'src/utils';

/**
 * Use `.toSatisfyAny` when you want to use a custom matcher by supplying a predicate function or asymmetric matcher for any matching value in an array.
 */
export function toSatisfyAny<E = any>(
  this: MatcherContext,
  actual: unknown,
  expected: ((x: E) => boolean) | AsymmetricMatcher,
) {
  const { printReceived, printExpected, matcherHint } = this.utils;

  if (typeof expected !== 'function' && !isAsymmetricMatcher(expected)) {
    return {
      pass: false,
      message: () =>
        matcherHint('.toSatisfyAny') +
        '\n\n' +
        `Expected predicate to be a function or asymmetric matcher but instead "${expected}" was found`,
    };
  }

  const predicate = typeof expected === 'function' ? expected : (item: E) => expected.asymmetricMatch(item);
  const pass = Array.isArray(actual) && actual.some(predicate);

  return {
    pass,
    message: () => {
      if (pass) {
        const failedOn = (actual as E[]).filter(predicate);
        return (
          matcherHint('.not.toSatisfyAny') +
          '\n\n' +
          'Expected array to not satisfy predicate for any value:\n' +
          `  ${printExpected(expected)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}\n` +
          'Failed on:\n' +
          `  ${printReceived(failedOn.length === 1 ? failedOn[0] : failedOn)}`
        );
      }

      return (
        matcherHint('.toSatisfyAny') +
        '\n\n' +
        'Expected array to satisfy predicate for any values:\n' +
        `  ${printExpected(expected)}\n` +
        'Received:\n' +
        `  ${printReceived(actual)}`
      );
    },
  };
}
