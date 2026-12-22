import type { MatcherContext } from 'src/utils';
import { areAllPrimitives, isObject, toSameValueKey } from 'src/utils';

/**
 * Use `.toContainAllValues` when checking if an object only contains all of the provided values.
 */
export function toContainAllValues<E = unknown>(this: MatcherContext, actual: unknown, values: readonly E[]) {
  const { printReceived, printExpected, matcherHint } = this.utils;

  const customTesters = this.customTesters ?? [];

  let pass = false;
  if (isObject(actual)) {
    const objectValues = Object.values(actual);
    if (objectValues.length === values.length) {
      if (customTesters.length === 0 && areAllPrimitives(objectValues) && areAllPrimitives(values)) {
        const counts = new Map<unknown, number>();
        for (const value of objectValues) {
          const key = toSameValueKey(value);
          counts.set(key, (counts.get(key) ?? 0) + 1);
        }
        pass = values.every(expectedValue => {
          const key = toSameValueKey(expectedValue);
          const count = counts.get(key) ?? 0;
          if (count === 0) {
            return false;
          }
          counts.set(key, count - 1);
          return true;
        });
      } else {
        const equalityTesters = [...customTesters, this.utils.iterableEquality];
        const remaining = [...objectValues];
        pass = values.every(expectedValue => {
          const index = remaining.findIndex(objectValue => this.equals(expectedValue, objectValue, equalityTesters));
          if (index === -1) {
            return false;
          }
          remaining.splice(index, 1);
          return true;
        });
      }
    }
  }

  return {
    pass,
    message: () =>
      pass
        ? matcherHint('.not.toContainAllValues') +
          '\n\n' +
          'Expected object to not contain all values:\n' +
          `  ${printExpected(values)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`
        : matcherHint('.toContainAllValues') +
          '\n\n' +
          'Expected object to contain all values:\n' +
          `  ${printExpected(values)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`,
  };
}
