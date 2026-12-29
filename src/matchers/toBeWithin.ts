import type { MatcherContext } from 'src/utils';

/**
 * Use `.toBeWithin` when checking if a `Number` or `BigInt` is in between the given bounds of: start (inclusive) and end (exclusive).
 */
export function toBeWithin(this: MatcherContext, actual: unknown, start: number | bigint, end: number | bigint) {
  const { printReceived, printExpected, matcherHint } = this.utils;

  const pass = (typeof actual === 'number' || typeof actual === 'bigint') && actual >= start && actual < end;

  return {
    pass,
    message: () =>
      pass
        ? matcherHint('.not.toBeWithin') +
          '\n\n' +
          'Expected number to not be within start (inclusive) and end (exclusive):\n' +
          `  start: ${printExpected(start)}  end: ${printExpected(end)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`
        : matcherHint('.toBeWithin') +
          '\n\n' +
          'Expected number to be within start (inclusive) and end (exclusive):\n' +
          `  start: ${printExpected(start)}  end: ${printExpected(end)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`,
  };
}
