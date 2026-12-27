import type { MatcherContext } from 'src/utils';

/**
 * Use `.toBeInRange` when checking if an array has elements in range min (inclusive) and max (exclusive).
 * Supports both number and BigInt values.
 */
export function toBeInRange(this: MatcherContext, actual: unknown, min: number | bigint, max: number | bigint) {
  const { printReceived, printExpected, matcherHint } = this.utils;

  if (!Array.isArray(actual)) {
    return {
      pass: false,
      message: () => matcherHint('.toBeInRange') + '\n\nExpected an array\nReceived: ' + printReceived(actual),
    };
  }

  const invalidIndex = actual.findIndex(
    option => !((typeof option === 'number' || typeof option === 'bigint') && option >= min && option < max),
  );

  const pass = invalidIndex === -1;

  return {
    pass,
    message: () =>
      pass
        ? matcherHint('.not.toBeInRange') +
          '\n\n' +
          `Expected Array to not be in range ${printExpected(min)}, ${printExpected(max)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`
        : matcherHint('.toBeInRange') +
          '\n\n' +
          `Expected: Array elements to be in range (${printExpected(min)}, ${printExpected(max)})\n` +
          `Received: Array element out of range ${printReceived(actual[invalidIndex])}`,
  };
}
