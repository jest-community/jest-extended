import type { MatcherContext } from 'src/utils';

/**
 * Use `.toBeFunction` when checking if a value is a `Function`.
 */
export function toBeFunction(this: MatcherContext, actual: unknown) {
  const { printReceived, matcherHint } = this.utils;

  const pass = typeof actual === 'function';

  return {
    pass,
    message: () =>
      pass
        ? matcherHint('.not.toBeFunction', 'received', '') +
          '\n\n' +
          'Expected value to not be a function, received:\n' +
          `  ${printReceived(actual)}`
        : matcherHint('.toBeFunction', 'received', '') +
          '\n\n' +
          'Expected to receive a function, received:\n' +
          `  ${printReceived(actual)}`,
  };
}
