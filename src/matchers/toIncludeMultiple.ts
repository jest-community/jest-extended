import type { MatcherContext } from 'src/utils';

/**
 * Use `.toIncludeMultiple` when checking if a `String` includes all of the given substrings.
 */
export function toIncludeMultiple(this: MatcherContext, actual: unknown, substrings: readonly string[]) {
  const { printReceived, printExpected, matcherHint } = this.utils;

  const pass = typeof actual === 'string' && substrings.every(value => actual.includes(value));

  return {
    pass,
    message: () =>
      pass
        ? matcherHint('.not.toIncludeMultiple') +
          '\n\n' +
          'Expected string to not contain all substrings: \n' +
          `  ${printExpected(substrings)}\n` +
          'Received: \n' +
          `  ${printReceived(actual)}`
        : matcherHint('.toIncludeMultiple') +
          '\n\n' +
          'Expected string to contain all substrings: \n' +
          `  ${printExpected(substrings)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`,
  };
}
