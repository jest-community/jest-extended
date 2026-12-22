import type { MatcherContext } from 'src/utils';
import { isDate } from 'src/utils';

/**
 * Use `.toBeAfter` when checking if a date occurs after the expected date.
 */
export function toBeAfter(this: MatcherContext, actual: unknown, date: Date) {
  const { printExpected, printReceived, matcherHint } = this.utils;

  const pass = isDate(actual) && actual > date;

  return {
    pass,
    message: () =>
      pass
        ? matcherHint('.not.toBeAfter', 'received', '') +
          '\n\n' +
          `Expected date to be after ${printExpected(date)} but received:\n` +
          `  ${printReceived(actual)}`
        : matcherHint('.toBeAfter', 'received', '') +
          '\n\n' +
          `Expected date to be after ${printExpected(date)} but received:\n` +
          `  ${printReceived(actual)}`,
  };
}
