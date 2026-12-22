import type { MatcherContext } from 'src/utils';

/**
 * Use `.toBeSymbol` when checking if a value is a `Symbol`.
 */
export function toBeSymbol(this: MatcherContext, actual: unknown) {
  const { printReceived, matcherHint } = this.utils;

  const pass = typeof actual === 'symbol';

  return {
    pass,
    message: () =>
      pass
        ? matcherHint('.not.toBeSymbol', 'received', '') +
          '\n\n' +
          'Expected value to not be a symbol, received:\n' +
          `  ${printReceived(actual)}`
        : matcherHint('.toBeSymbol', 'received', '') +
          '\n\n' +
          'Expected to receive a symbol, received:\n' +
          `  ${printReceived(actual)}`,
  };
}
