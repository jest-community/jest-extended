import type { AsymmetricMatcher, MatcherContext } from 'src/utils';
import { isAsymmetricMatcher } from 'src/utils';

/**
 * Use `.toSatisfyAll` when you want to use a custom matcher by supplying a predicate function or asymmetric matcher for all values in an array.
 */
export function toSatisfyAll<E = any>(
  this: MatcherContext,
  actual: unknown,
  predicate: ((x: E) => boolean) | AsymmetricMatcher,
) {
  const { printReceived, printExpected, matcherHint } = this.utils;

  if (typeof predicate !== 'function' && !isAsymmetricMatcher(predicate)) {
    return {
      pass: false,
      message: () =>
        matcherHint('.toSatisfyAll') +
        '\n\n' +
        `Expected predicate to be a function or asymmetric matcher but instead "${predicate}" was found`,
    };
  }

  const matches = typeof predicate === 'function' ? predicate : (item: E) => predicate.asymmetricMatch(item);
  const pass = Array.isArray(actual) && actual.every(matches);

  return {
    pass,
    message: () => {
      if (pass) {
        return (
          matcherHint('.not.toSatisfyAll') +
          '\n\n' +
          'Expected array to not satisfy predicate for all values:\n' +
          `  ${printExpected(predicate)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`
        );
      }

      let failedOnMessage = '';
      if (Array.isArray(actual)) {
        const failedOn = actual.filter(item => !matches(item));
        failedOnMessage = `\nFailed on:\n  ${printReceived(failedOn.length === 1 ? failedOn[0] : failedOn)}`;
      }

      return (
        matcherHint('.toSatisfyAll') +
        '\n\n' +
        'Expected array to satisfy predicate for all values:\n' +
        `  ${printExpected(predicate)}\n` +
        'Received:\n' +
        `  ${printReceived(actual)}` +
        failedOnMessage
      );
    },
  };
}
