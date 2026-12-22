import type { MatcherContext } from 'src/utils';

/**
 * Use `.toBeNegative` when checking if a value is a negative `Number` or `BigInt`.
 */
export function toBeNegative(this: MatcherContext, actual: unknown) {
  const { printReceived, matcherHint } = this.utils;

  const pass =
    (typeof actual === 'number' && Number.isFinite(actual) && actual < 0) ||
    (typeof actual === 'bigint' && actual < BigInt(0));

  return {
    pass,
    message: () =>
      pass
        ? matcherHint('.not.toBeNegative', 'received', '') +
          '\n\n' +
          'Expected value to not be a negative number received:\n' +
          `  ${printReceived(actual)}`
        : matcherHint('.toBeNegative', 'received', '') +
          '\n\n' +
          'Expected value to be a negative number received:\n' +
          `  ${printReceived(actual)}`,
  };
}
