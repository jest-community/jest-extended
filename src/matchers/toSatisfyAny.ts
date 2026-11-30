import type { AsymmetricMatcher, MatcherContext } from 'src/utils';
import { isAsymmetricMatcher } from 'src/utils';

export function toSatisfyAny<E = unknown>(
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
  let pass = false;
  if (Array.isArray(actual)) {
    pass = actual.some(predicate);
  }

  return {
    pass,
    message: () =>
      pass
        ? matcherHint('.not.toSatisfyAny') +
          '\n\n' +
          'Expected array to not satisfy predicate for any value:\n' +
          `  ${printExpected(expected)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`
        : matcherHint('.toSatisfyAny') +
          '\n\n' +
          'Expected array to satisfy predicate for any values:\n' +
          `  ${printExpected(expected)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`,
  };
}
