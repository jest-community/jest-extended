import type { MatcherContext } from 'src/utils';
import { isDate } from 'src/utils';

/**
 * Use `.toBeBeforeOrEqualTo` when checking if a date equals or occurs before the expected date.
 */
export function toBeBeforeOrEqualTo(this: MatcherContext, actual: unknown, date: Date) {
  const { matcherHint, printExpected, printReceived } = this.utils;

  const pass = isDate(actual) && actual <= date;

  return {
    pass,
    message: () =>
      pass
        ? matcherHint('.not.toBeBeforeOrEqualTo', 'received', '') +
          '\n\n' +
          `Expected date to be before or equal to ${printExpected(date)} but received:\n` +
          `  ${printReceived(actual)}`
        : matcherHint('.toBeBeforeOrEqualTo', 'received', '') +
          '\n\n' +
          `Expected date to be before or equal to ${printExpected(date)} but received:\n` +
          `  ${printReceived(actual)}`,
  };
}
