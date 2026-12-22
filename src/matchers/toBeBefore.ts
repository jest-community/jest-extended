import type { MatcherContext } from 'src/utils';

/**
 * Use `.toBeBefore` when checking if a date occurs before the expected date.
 */
export function toBeBefore(this: MatcherContext, actual: unknown, expected: Date) {
  const { matcherHint, printExpected, printReceived } = this.utils;

  const pass = actual instanceof Date && actual < expected;

  return {
    pass,
    message: () =>
      pass
        ? matcherHint('.not.toBeBefore', 'received', '') +
          '\n\n' +
          `Expected date to be before ${printExpected(expected)} but received:\n` +
          `  ${printReceived(actual)}`
        : matcherHint('.toBeBefore', 'received', '') +
          '\n\n' +
          `Expected date to be before ${printExpected(expected)} but received:\n` +
          `  ${printReceived(actual)}`,
  };
}
