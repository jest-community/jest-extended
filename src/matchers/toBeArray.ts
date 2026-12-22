import type { MatcherContext } from 'src/utils';

/**
 * Use `.toBeArray` when checking if a value is an `Array`.
 */
export function toBeArray(this: MatcherContext, expected: unknown) {
  const { matcherHint, printReceived } = this.utils;

  const pass = Array.isArray(expected);

  return {
    pass,
    message: () =>
      pass
        ? matcherHint('.not.toBeArray', 'received', '') +
          '\n\n' +
          'Expected value to not be an array received:\n' +
          `  ${printReceived(expected)}`
        : matcherHint('.toBeArray', 'received', '') +
          '\n\n' +
          'Expected value to be an array received:\n' +
          `  ${printReceived(expected)}`,
  };
}
