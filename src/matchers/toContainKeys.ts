import type { MatcherContext } from 'src/utils';
import { isObject } from 'src/utils';

/**
 * Use `.toContainKeys` when checking if an object has all of the provided keys.
 */
export function toContainKeys<E = unknown>(
  this: MatcherContext,
  actual: unknown,
  expected: readonly (keyof E | string)[],
) {
  const { printReceived, printExpected, matcherHint } = this.utils;

  const pass = isObject(actual) && expected.every(key => Object.hasOwn(actual, key));

  return {
    pass,
    message: () =>
      pass
        ? matcherHint('.not.toContainKeys') +
          '\n\n' +
          'Expected object to not contain all keys:\n' +
          `  ${printExpected(expected)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`
        : matcherHint('.toContainKeys') +
          '\n\n' +
          'Expected object to contain all keys:\n' +
          `  ${printExpected(expected)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`,
  };
}
