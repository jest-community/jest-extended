import type { MatcherContext } from 'src/utils';
import { contains, isObject } from 'src/utils';

/**
 * Use `.toContainValue` when checking if an object contains the provided value.
 */
export function toContainValue<E = unknown>(this: MatcherContext, actual: unknown, expected: E) {
  const { printReceived, printExpected, matcherHint } = this.utils;

  const equalityTesters = [...(this.customTesters ?? []), this.utils.iterableEquality];

  let pass = false;
  if (isObject(actual)) {
    const values = Object.values(actual);
    pass = contains((a, b) => this.equals(a, b, equalityTesters), values, expected);
  }

  return {
    pass,
    message: () =>
      pass
        ? matcherHint('.not.toContainValue') +
          '\n\n' +
          'Expected object to not contain value:\n' +
          `  ${printExpected(expected)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`
        : matcherHint('.toContainValue') +
          '\n\n' +
          'Expected object to contain value:\n' +
          `  ${printExpected(expected)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`,
  };
}
