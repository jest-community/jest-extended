import type { MatcherContext } from 'src/utils';
import { isObject } from 'src/utils';

/**
 * Use `.toContainKey` when checking if an object contains the provided key.
 */
export function toContainKey<E = unknown>(this: MatcherContext, actual: unknown, expected: keyof E | string) {
  const { printReceived, printExpected, matcherHint } = this.utils;

  const pass = isObject(actual) && Object.hasOwn(actual, expected);

  return {
    pass,
    message: () =>
      pass
        ? matcherHint('.not.toContainKey') +
          '\n\n' +
          'Expected object to not contain key:\n' +
          `  ${printExpected(expected)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`
        : matcherHint('.toContainKey') +
          '\n\n' +
          'Expected object to contain key:\n' +
          `  ${printExpected(expected)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`,
  };
}
