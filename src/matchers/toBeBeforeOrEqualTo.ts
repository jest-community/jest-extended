import type { MatcherContext } from 'src/utils';

/**
 * Use `.toBeBeforeOrEqualTo` when checking if a date equals or occurs before the expected date.
 */
export function toBeBeforeOrEqualTo(this: MatcherContext, actual: unknown, expected: Date) {
  const { matcherHint, printExpected, printReceived } = this.utils;

  const pass = actual instanceof Date && actual <= expected;

  return {
    pass,
    message: () =>
      pass
        ? matcherHint('.not.toBeBeforeOrEqualTo', 'received', '') +
          '\n\n' +
          `Expected date to be before or equal to ${printExpected(expected)} but received:\n` +
          `  ${printReceived(actual)}`
        : matcherHint('.toBeBeforeOrEqualTo', 'received', '') +
          '\n\n' +
          `Expected date to be before or equal to ${printExpected(expected)} but received:\n` +
          `  ${printReceived(actual)}`,
  };
}
