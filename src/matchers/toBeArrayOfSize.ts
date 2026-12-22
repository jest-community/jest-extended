import type { MatcherContext } from 'src/utils';
import { determinePropertyMessage } from 'src/utils';

/**
 * Use `.toBeArrayOfSize` when checking if a value is an `Array` of the expected size.
 */
export function toBeArrayOfSize(this: MatcherContext, actual: unknown, size: number) {
  const { printExpected, printReceived, matcherHint } = this.utils;

  const pass = Array.isArray(actual) && actual.length === size;

  return {
    pass,
    message: () =>
      pass
        ? matcherHint('.not.toBeArrayOfSize') +
          '\n\n' +
          'Expected value to not be an array of size:\n' +
          `  ${printExpected(size)}\n` +
          'Received:\n' +
          `  value: ${printReceived(actual)}\n` +
          `  length: ${printReceived(determinePropertyMessage(actual, 'length'))}`
        : matcherHint('.toBeArrayOfSize') +
          '\n\n' +
          'Expected value to be an array of size:\n' +
          `  ${printExpected(size)}\n` +
          'Received:\n' +
          `  value: ${printReceived(actual)}\n` +
          `  length: ${printReceived(determinePropertyMessage(actual, 'length'))}`,
  };
}
