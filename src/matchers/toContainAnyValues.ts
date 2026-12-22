import type { MatcherContext } from 'src/utils';
import { contains, isObject } from 'src/utils';

/**
 * Use `.toContainAnyValues` when checking if an object contains at least one of the provided values.
 */
export function toContainAnyValues<E = unknown>(this: MatcherContext, actual: unknown, expected: readonly E[]) {
  const { printReceived, printExpected, matcherHint } = this.utils;

  const equalityTesters = [...(this.customTesters ?? []), this.utils.iterableEquality];

  let pass = false;
  if (isObject(actual)) {
    const objectValues = Object.values(actual);
    pass = expected.some(value => contains((a, b) => this.equals(a, b, equalityTesters), objectValues, value));
  }

  return {
    pass,
    message: () =>
      pass
        ? matcherHint('.not.toContainAnyValues') +
          '\n\n' +
          'Expected object to not contain any of the following values:\n' +
          `  ${printExpected(expected)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`
        : matcherHint('.toContainAnyValues') +
          '\n\n' +
          'Expected object to contain any of the following values:\n' +
          `  ${printExpected(expected)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`,
  };
}
