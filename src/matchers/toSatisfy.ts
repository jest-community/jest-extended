import type { AsymmetricMatcher, MatcherContext } from 'src/utils';
import { isAsymmetricMatcher } from 'src/utils';

/**
 * Use `.toSatisfy` when you want to use a custom matcher by supplying a predicate function or asymmetric matcher.
 */
export function toSatisfy<E = any>(this: MatcherContext, actual: E, expected: ((x: E) => boolean) | AsymmetricMatcher) {
  const { printReceived, printExpected, matcherHint } = this.utils;

  if (typeof expected !== 'function' && !isAsymmetricMatcher(expected)) {
    return {
      pass: false,
      message: () =>
        matcherHint('.toSatisfy', 'received', '') +
        '\n\n' +
        `Expected predicate to be a function or asymmetric matcher but instead "${expected}" was found`,
    };
  }

  const pass = typeof expected === 'function' ? expected(actual) : expected.asymmetricMatch(actual);

  return {
    pass,
    message: () =>
      pass
        ? matcherHint('.not.toSatisfy', 'received', '') +
          '\n\n' +
          'Expected value to not satisfy:\n' +
          `  ${printExpected(expected)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`
        : matcherHint('.toSatisfy', 'received', '') +
          '\n\n' +
          'Expected value to satisfy:\n' +
          `  ${printExpected(expected)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`,
  };
}
