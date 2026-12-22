import type { MatcherContext } from 'src/utils';
import { isObject } from 'src/utils';

/**
 * Use `.toContainAnyKeys` when checking if an object contains at least one of the provided keys.
 */
export function toContainAnyKeys<E = unknown>(
  this: MatcherContext,
  actual: unknown,
  expected: readonly (keyof E | string)[],
) {
  const { printReceived, printExpected, matcherHint } = this.utils;

  const pass = isObject(actual) && expected.some(key => Object.hasOwn(actual, key));

  return {
    pass,
    message: () =>
      pass
        ? matcherHint('.not.toContainAnyKeys') +
          '\n\n' +
          'Expected object not to contain any of the following keys:\n' +
          `  ${printExpected(expected)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`
        : matcherHint('.toContainAnyKeys') +
          '\n\n' +
          'Expected object to contain any of the following keys:\n' +
          `  ${printExpected(expected)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`,
  };
}
