import type { AsymmetricMatcher, MatcherContext } from 'src/utils';
import { isAsymmetricMatcher } from 'src/utils';

/**
 * Use `.toSatisfyAny` when you want to use a custom matcher by supplying a predicate function or asymmetric matcher for any matching value in an array.
 */
export function toSatisfyAny<E = any>(
  this: MatcherContext,
  actual: unknown,
  predicate: ((x: E) => boolean) | AsymmetricMatcher,
) {
  const { printReceived, printExpected, matcherHint } = this.utils;

  if (typeof predicate !== 'function' && !isAsymmetricMatcher(predicate)) {
    return {
      pass: false,
      message: () =>
        matcherHint('.toSatisfyAny') +
        '\n\n' +
        `Expected predicate to be a function or asymmetric matcher but instead "${predicate}" was found`,
    };
  }

  const matches = typeof predicate === 'function' ? predicate : (item: E) => predicate.asymmetricMatch(item);
  const pass = Array.isArray(actual) && actual.some(matches);

  return {
    pass,
    message: () => {
      if (pass) {
        const failedOn = (actual as E[]).filter(matches);
        return (
          matcherHint('.not.toSatisfyAny') +
          '\n\n' +
          'Expected array to not satisfy predicate for any value:\n' +
          `  ${printExpected(predicate)}\n` +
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
        `  ${printExpected(predicate)}\n` +
        'Received:\n' +
        `  ${printReceived(actual)}`
      );
    },
  };
}
