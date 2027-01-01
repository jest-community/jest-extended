import type { MatcherContext } from 'src/utils';

/**
 * Use `.toEqualCaseInsensitive` when checking if a string is equal (===) to another ignoring the casing of both strings.
 */
export function toEqualCaseInsensitive(this: MatcherContext, actual: unknown, expected: string) {
  const { printReceived, printExpected, matcherHint } = this.utils;

  const pass =
    typeof actual === 'string' && typeof expected === 'string' && actual.toLowerCase() === expected.toLowerCase();

  return {
    pass,
    message: () =>
      pass
        ? matcherHint('.not.toEqualCaseInsensitive') +
          '\n\n' +
          'Expected values to not be equal while ignoring case (using ===):\n' +
          `  ${printExpected(expected)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`
        : matcherHint('.toEqualCaseInsensitive') +
          '\n\n' +
          'Expected values to be equal while ignoring case (using ===):\n' +
          `  ${printExpected(expected)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`,
  };
}
