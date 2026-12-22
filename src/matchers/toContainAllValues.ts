import type { MatcherContext } from 'src/utils';
import { isObject } from 'src/utils';

/**
 * Use `.toContainAllValues` when checking if an object only contains all of the provided values.
 */
export function toContainAllValues<E = unknown>(this: MatcherContext, actual: unknown, values: readonly E[]) {
  const { printReceived, printExpected, matcherHint } = this.utils;

  const equalityTesters = [...(this.customTesters ?? []), this.utils.iterableEquality];

  let pass = false;
  if (isObject(actual)) {
    const objectValues = Object.values(actual);
    if (objectValues.length === values.length) {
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
