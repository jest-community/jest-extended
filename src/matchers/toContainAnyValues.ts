import type { MatcherContext } from 'src/utils';
import { areAllPrimitives, contains, toPrimitiveKey } from 'src/utils';

export function toContainAnyValues<E = unknown>(this: MatcherContext, actual: unknown, expected: readonly E[]) {
  const { printReceived, printExpected, matcherHint } = this.utils;

  const customTesters = this.customTesters ?? [];

  let pass = false;
  if (typeof actual === 'object' && actual !== null && !Array.isArray(actual)) {
    const objectValues = Object.values(actual as Record<string, unknown>);
    if (customTesters.length === 0 && areAllPrimitives(objectValues) && areAllPrimitives(expected)) {
      const valueSet = new Set(objectValues.map(toPrimitiveKey));
      pass = expected.some(value => valueSet.has(toPrimitiveKey(value)));
    } else {
      const equalityTesters = [...customTesters, this.utils.iterableEquality];
      const equals = (a: unknown, b: unknown) => this.equals(a, b, equalityTesters);
      pass = expected.some(value => contains(equals, objectValues, value));
    }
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
