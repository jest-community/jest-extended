import type { AsymmetricMatcher, MatcherContext } from 'src/utils';
import { isAsymmetricMatcher } from 'src/utils';

/**
 * Use `.toSatisfy` when you want to use a custom matcher by supplying a predicate function or asymmetric matcher.
 */
export function toSatisfy<E = any>(
  this: MatcherContext,
  actual: E,
  predicate: ((x: E) => boolean) | AsymmetricMatcher,
) {
  const { printReceived, printExpected, matcherHint } = this.utils;

  if (typeof predicate !== 'function' && !isAsymmetricMatcher(predicate)) {
    return {
      pass: false,
      message: () =>
        matcherHint('.toSatisfy', 'received', '') +
        '\n\n' +
        `Expected predicate to be a function or asymmetric matcher but instead "${predicate}" was found`,
    };
  }

  const pass = typeof predicate === 'function' ? predicate(actual) : predicate.asymmetricMatch(actual);

  return {
    pass,
    message: () =>
      pass
        ? matcherHint('.not.toSatisfy', 'received', '') +
          '\n\n' +
          'Expected value to not satisfy:\n' +
          `  ${printExpected(predicate)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`
        : matcherHint('.toSatisfy', 'received', '') +
          '\n\n' +
          'Expected value to satisfy:\n' +
          `  ${printExpected(predicate)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`,
  };
}
