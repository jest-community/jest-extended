import type { MatcherContext } from 'src/utils';

/**
 * Use `.toContainOneOf` when checking if a `String` includes at least one of the given substrings.
 */
export function toContainOneOf(this: MatcherContext, actual: unknown, substrings: readonly string[]) {
  const { printReceived, printExpected, matcherHint } = this.utils;

  const pass = typeof actual === 'string' && substrings.some(value => actual.includes(value));

  return {
    pass,
    message: () =>
      pass
        ? matcherHint('.not.toContainOneOf') +
          '\n\n' +
          'Expected string to not contain any of the substrings: \n' +
          `  ${printExpected(substrings)}\n` +
          'Received: \n' +
          `  ${printReceived(actual)}`
        : matcherHint('.toContainOneOf') +
          '\n\n' +
          'Expected string to contain at least one of the substrings: \n' +
          `  ${printExpected(substrings)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`,
  };
}
