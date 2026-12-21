import type { MatcherContext } from 'src/utils';
import { isDate } from 'src/utils';

/**
 * Use `.toBeAfterOrEqualTo` when checking if a date equals or occurs after the expected date.
 */
export function toBeAfterOrEqualTo(this: MatcherContext, actual: unknown, date: Date) {
  const { printExpected, printReceived, matcherHint } = this.utils;

  const pass = isDate(actual) && actual >= date;

  return {
    pass,
    message: () =>
      pass
        ? matcherHint('.not.toBeAfterOrEqualTo', 'received', '') +
          '\n\n' +
          `Expected date to be after or equal to ${printExpected(date)} but received:\n` +
          `  ${printReceived(actual)}`
        : matcherHint('.toBeAfterOrEqualTo', 'received', '') +
          '\n\n' +
          `Expected date to be after or equal to ${printExpected(date)} but received:\n` +
          `  ${printReceived(actual)}`,
  };
}
