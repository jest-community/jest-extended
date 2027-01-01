import type { MatcherContext } from 'src/utils';

/**
 * Use `.toEndWith` when checking if a `String` ends with a given `String` suffix.
 */
export function toEndWith(this: MatcherContext, actual: unknown, suffix: string) {
  const { printReceived, printExpected, matcherHint } = this.utils;

  const pass = typeof actual === 'string' && typeof suffix === 'string' && actual.endsWith(suffix);

  return {
    pass,
    message: () =>
      pass
        ? matcherHint('.not.toEndWith') +
          '\n\n' +
          'Expected string to not end with:\n' +
          `  ${printExpected(suffix)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`
        : matcherHint('.toEndWith') +
          '\n\n' +
          'Expected string to end with:\n' +
          `  ${printExpected(suffix)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`,
  };
}
