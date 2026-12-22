import type { MatcherContext } from 'src/utils';

/**
 * Use `.toBeExtensible` when checking if an object is extensible.
 */
export function toBeExtensible(this: MatcherContext, actual: unknown) {
  const { matcherHint, printReceived } = this.utils;

  const pass = Object.isExtensible(actual);

  return {
    pass,
    message: () =>
      pass
        ? matcherHint('.not.toBeExtensible', 'received', '') +
          '\n\n' +
          'Expected value to not be extensible received:\n' +
          `  ${printReceived(actual)}\n`
        : matcherHint('.toBeExtensible', 'received', '') +
          '\n\n' +
          'Expected value to be extensible received:\n' +
          `  ${printReceived(actual)}`,
  };
}
