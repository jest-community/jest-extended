import type { MatcherContext } from 'src/utils';
import { isBoxedString } from 'src/utils';

/**
 * Use `.toBeString` when checking if a value is a `String`.
 */
export function toBeString(this: MatcherContext, expected: unknown) {
  const { printReceived, printExpected, matcherHint } = this.utils;

  const pass = typeof expected === 'string' || isBoxedString(expected);

  return {
    pass,
    message: () =>
      pass
        ? matcherHint('.not.toBeString', 'received', '') +
          '\n\n' +
          'Expected value to not be of type string received:\n' +
          `  ${printReceived(expected)}`
        : matcherHint('.toBeString', 'received', '') +
          '\n\n' +
          'Expected value to be of type string:\n' +
          `  ${printExpected('type of string')}\n` +
          'Received:\n' +
          `  ${printReceived(typeof expected)}`,
  };
}
