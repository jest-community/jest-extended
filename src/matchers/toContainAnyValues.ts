import type { MatcherContext } from 'src/utils';
import { areAllPrimitives, contains, isObject, toSameValueKey } from 'src/utils';

/**
 * Use `.toContainAnyValues` when checking if an object contains at least one of the provided values.
 */
export function toContainAnyValues<E = unknown>(this: MatcherContext, actual: unknown, values: readonly E[]) {
  const { printReceived, printExpected, matcherHint } = this.utils;

  const customTesters = this.customTesters ?? [];

  let pass = false;
  if (isObject(actual)) {
    const objectValues = Object.values(actual);
    if (customTesters.length === 0 && areAllPrimitives(objectValues) && areAllPrimitives(values)) {
      const valueSet = new Set(objectValues.map(toSameValueKey));
      pass = values.some(value => valueSet.has(toSameValueKey(value)));
    } else {
      const equalityTesters = [...customTesters, this.utils.iterableEquality];
      const equals = (a: unknown, b: unknown) => this.equals(a, b, equalityTesters);
      pass = values.some(value => contains(equals, objectValues, value));
    }
  }

  return {
    pass,
    message: () =>
      pass
        ? matcherHint('.not.toContainAnyValues') +
          '\n\n' +
          'Expected object to not contain any of the following values:\n' +
          `  ${printExpected(values)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`
        : matcherHint('.toContainAnyValues') +
          '\n\n' +
          'Expected object to contain any of the following values:\n' +
          `  ${printExpected(values)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`,
  };
}
