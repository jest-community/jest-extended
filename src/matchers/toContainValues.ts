import type { MatcherContext } from 'src/utils';
import { contains, isObject } from 'src/utils';

/**
 * Use `.toContainValues` when checking if an object contains all of the provided values.
 */
export function toContainValues<E = unknown>(this: MatcherContext, actual: unknown, values: readonly E[]) {
  const { printReceived, printExpected, matcherHint } = this.utils;

  const equalityTesters = [...(this.customTesters ?? []), this.utils.iterableEquality];

  let pass = false;
  if (isObject(actual)) {
    const objectValues = Object.values(actual);
    pass = values.every(value => contains((a, b) => this.equals(a, b, equalityTesters), objectValues, value));
  }

  return {
    pass,
    message: () =>
      pass
        ? matcherHint('.not.toContainValues') +
          '\n\n' +
          'Expected object to not contain all values:\n' +
          `  ${printExpected(values)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`
        : matcherHint('.toContainValues') +
          '\n\n' +
          'Expected object to contain all values:\n' +
          `  ${printExpected(values)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`,
  };
}
