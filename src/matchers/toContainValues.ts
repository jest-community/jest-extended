import type { MatcherContext } from 'src/utils';
import { areAllPrimitives, contains, toPrimitiveKey } from 'src/utils';

export function toContainValues<E = unknown>(this: MatcherContext, actual: unknown, expected: readonly E[]) {
  const { printReceived, printExpected, matcherHint } = this.utils;

  const customTesters = this.customTesters ?? [];

  let pass = false;
  if (typeof actual === 'object' && actual !== null && !Array.isArray(actual)) {
    const values = Object.values(actual as Record<string, unknown>);
    if (customTesters.length === 0 && areAllPrimitives(values) && areAllPrimitives(expected)) {
      const valueSet = new Set(values.map(toPrimitiveKey));
      pass = expected.every(value => valueSet.has(toPrimitiveKey(value)));
    } else {
      const equalityTesters = [...customTesters, this.utils.iterableEquality];
      const equals = (a: unknown, b: unknown) => this.equals(a, b, equalityTesters);
      pass = expected.every(value => contains(equals, values, value));
    }
  }

  return {
    pass,
    message: () =>
      pass
        ? matcherHint('.not.toContainValues') +
          '\n\n' +
          'Expected object to not contain all values:\n' +
          `  ${printExpected(expected)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`
        : matcherHint('.toContainValues') +
          '\n\n' +
          'Expected object to contain all values:\n' +
          `  ${printExpected(expected)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`,
  };
}
