import type { MatcherContext } from 'src/utils';
import { isObject } from 'src/utils';

/**
 * Use `.toBeObject` when checking if a value is an `Object`.
 */
export function toBeObject(this: MatcherContext, actual: unknown) {
  const { printReceived, matcherHint } = this.utils;

  const pass = isObject(actual);

  return {
    pass,
    message: () =>
      pass
        ? matcherHint('.not.toBeObject', 'received', '') +
          '\n\n' +
          'Expected value to not be an object, received:\n' +
          `  ${printReceived(actual)}`
        : matcherHint('.toBeObject', 'received', '') +
          '\n\n' +
          'Expected value to be an object, received:\n' +
          `  ${printReceived(actual)}`,
  };
}
