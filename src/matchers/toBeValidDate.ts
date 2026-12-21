import type { MatcherContext } from 'src/utils';
import { isDate } from 'src/utils';

/**
 * Use `.toBeValidDate` when checking if a value is a valid `Date`.
 */
export function toBeValidDate(this: MatcherContext, actual: unknown) {
  const { printReceived, matcherHint } = this.utils;

  const pass = isDate(actual) && !isNaN(actual.getTime());

  return {
    pass,
    message: () =>
      pass
        ? matcherHint('.not.toBeValidDate', 'received', '') +
          '\n\n' +
          'Expected value to not be a valid date received:\n' +
          `  ${printReceived(actual)}`
        : matcherHint('.toBeValidDate', 'received', '') +
          '\n\n' +
          'Expected value to be a valid date received:\n' +
          `  ${printReceived(actual)}`,
  };
}
