import type { MatcherContext } from 'src/utils';
import { isDate } from 'src/utils';

/**
 * Use `.toBeBetween` when checking if a date occurs between `startDate` and `endDate`.
 */
export function toBeBetween(this: MatcherContext, actual: unknown, startDate: Date, endDate: Date) {
  const { matcherHint, printExpected, printReceived } = this.utils;

  const pass = isDate(actual) && actual >= startDate && actual <= endDate;

  return {
    pass,
    message: () =>
      pass
        ? matcherHint('.not.toBeBetween', 'received', '') +
          '\n\n' +
          `Expected date to be between ${printExpected(startDate)} and ${printExpected(endDate)} but received:\n` +
          `  ${printReceived(actual)}`
        : matcherHint('.toBeBetween', 'received', '') +
          '\n\n' +
          `Expected date to be between ${printExpected(startDate)} and ${printExpected(endDate)} but received:\n` +
          `  ${printReceived(actual)}`,
  };
}
