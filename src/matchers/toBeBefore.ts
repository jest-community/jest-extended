import type { MatcherContext } from 'src/utils';

/**
 * Use `.toBeBefore` when checking if a date occurs before the expected date.
 */
export function toBeBefore(this: MatcherContext, actual: unknown, date: Date) {
  const { matcherHint, printExpected, printReceived } = this.utils;

  const pass = actual instanceof Date && actual < date;

  return {
    pass,
    message: () =>
      pass
        ? matcherHint('.not.toBeBefore', 'received', '') +
          '\n\n' +
          `Expected date to be before ${printExpected(date)} but received:\n` +
          `  ${printReceived(actual)}`
        : matcherHint('.toBeBefore', 'received', '') +
          '\n\n' +
          `Expected date to be before ${printExpected(date)} but received:\n` +
          `  ${printReceived(actual)}`,
  };
}
