import type { MatcherContext } from 'src/utils';

/**
 * Use `.toBeEven` when checking if a value is an even `Number` or `BigInt`.
 */
export function toBeEven(this: MatcherContext, actual: unknown) {
  const { printReceived, matcherHint } = this.utils;

  const pass =
    (typeof actual === 'number' && !isNaN(actual) && actual % 2 === 0) ||
    (typeof actual === 'bigint' && actual % BigInt(2) === BigInt(0));

  return {
    pass,
    message: () =>
      pass
        ? matcherHint('.not.toBeEven', 'received', '') +
          '\n\n' +
          'Expected value to not be an even number received:\n' +
          ` ${printReceived(actual)}`
        : matcherHint('.toBeEven', 'received', '') +
          '\n\n' +
          'Expected value to be an even number received:\n' +
          ` ${printReceived(actual)}`,
  };
}
