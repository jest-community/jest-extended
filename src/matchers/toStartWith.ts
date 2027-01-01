import type { MatcherContext } from 'src/utils';

/**
 * Use `.toStartWith` when checking if a `String` starts with a given `String` prefix.
 */
export function toStartWith(this: MatcherContext, actual: unknown, prefix: string) {
  const { printReceived, printExpected, matcherHint } = this.utils;

  const pass = typeof actual === 'string' && typeof prefix === 'string' && actual.startsWith(prefix);

  return {
    pass,
    message: () =>
      pass
        ? matcherHint('.not.toStartWith') +
          '\n\n' +
          'Expected string to not start with:\n' +
          `  ${printExpected(prefix)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`
        : matcherHint('.toStartWith') +
          '\n\n' +
          'Expected string to start with:\n' +
          `  ${printExpected(prefix)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`,
  };
}
