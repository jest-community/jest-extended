import type { MatcherContext } from 'src/utils';

/**
 * Use `.toBeFinite` when checking if a value is a `Number`, not `NaN` or `Infinity`, or a `BigInt`.
 */
export function toBeFinite(this: MatcherContext, actual: unknown) {
  const { printReceived, matcherHint } = this.utils;

  const pass = Number.isFinite(actual) || typeof actual === 'bigint';

  return {
    pass,
    message: () =>
      pass
        ? matcherHint('.not.toBeFinite', 'received', '') +
          '\n\n' +
          'Expected value to not be finite received:\n' +
          `  ${printReceived(actual)}`
        : matcherHint('.toBeFinite', 'received', '') +
          '\n\n' +
          'Expected value to be finite received:\n' +
          `  ${printReceived(actual)}`,
  };
}
