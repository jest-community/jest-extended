import type { MatcherContext } from 'src/utils';
import { isBoxedBoolean } from 'src/utils';

/**
 * Use `.toBeBoolean` when checking if a value is a `Boolean`.
 */
export function toBeBoolean(this: MatcherContext, actual: unknown) {
  const { matcherHint, printReceived } = this.utils;

  const pass = typeof actual === 'boolean' || isBoxedBoolean(actual);

  return {
    pass,
    message: () =>
      pass
        ? matcherHint('.not.toBeBoolean', 'received', '') +
          '\n\n' +
          'Expected value to not be of type boolean, received:\n' +
          `  ${printReceived(actual)}`
        : matcherHint('.toBeBoolean', 'received', '') +
          '\n\n' +
          'Expected value to be of type boolean, received:\n' +
          `  ${printReceived(actual)}`,
  };
}
