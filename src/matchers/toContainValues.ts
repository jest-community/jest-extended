import type { MatcherContext } from 'src/utils';
import { areAllPrimitives, contains, isObject, toSameValueKey } from 'src/utils';

/**
 * Use `.toContainValues` when checking if an object contains all of the provided values.
 */
export function toContainValues<E = unknown>(this: MatcherContext, actual: unknown, values: readonly E[]) {
  const { printReceived, printExpected, matcherHint } = this.utils;

  const customTesters = this.customTesters ?? [];

  let pass = false;
  if (isObject(actual)) {
    const objectValues = Object.values(actual);
    if (customTesters.length === 0 && areAllPrimitives(objectValues) && areAllPrimitives(values)) {
      const valueSet = new Set(objectValues.map(toSameValueKey));
      pass = values.every(value => valueSet.has(toSameValueKey(value)));
    } else {
      const equalityTesters = [...customTesters, this.utils.iterableEquality];
      const equals = (a: unknown, b: unknown) => this.equals(a, b, equalityTesters);
      pass = values.every(value => contains(equals, objectValues, value));
    }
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
