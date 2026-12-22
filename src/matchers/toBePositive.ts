import type { MatcherContext } from 'src/utils';

/**
 * Use `.toBePositive` when checking if a value is a positive `Number` or `BigInt`.
 */
export function toBePositive(this: MatcherContext, actual: unknown) {
  const { printReceived, matcherHint } = this.utils;

  const pass = (isNumber(actual) || isBigInt(actual)) && isPositive(actual);

  return {
    pass,
    message: () =>
      pass
        ? matcherHint('.not.toBePositive', 'received', '') +
          '\n\n' +
          'Expected value to not be positive received:\n' +
          `  ${printReceived(actual)}`
        : matcherHint('.toBePositive', 'received', '') +
          '\n\n' +
          'Expected value to be positive received:\n' +
          `  ${printReceived(actual)}`,
  };
}

const isNumber = (value: unknown): value is number => typeof value === 'number' && !isNaN(value) && isFinite(value);
const isBigInt = (value: unknown): value is bigint => typeof value === 'bigint';
const isPositive = (value: number | bigint) => {
  if (typeof value === 'bigint') return value > 0n;
  return value > 0;
};
