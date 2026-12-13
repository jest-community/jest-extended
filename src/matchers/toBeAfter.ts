import type { MatcherContext } from 'src/utils';

export function toBeAfter(this: MatcherContext, actual: unknown, after: Date) {
  const { printExpected, printReceived, matcherHint } = this.utils;

  const pass = actual instanceof Date && actual > after;

  return {
    pass,
    message: () =>
      pass
        ? matcherHint('.not.toBeAfter', 'received', '') +
          '\n\n' +
          `Expected date to be after ${printExpected(after)} but received:\n` +
          `  ${printReceived(actual)}`
        : matcherHint('.toBeAfter', 'received', '') +
          '\n\n' +
          `Expected date to be after ${printExpected(after)} but received:\n` +
          `  ${printReceived(actual)}`,
  };
}
