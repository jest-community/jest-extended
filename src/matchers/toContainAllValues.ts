import type { MatcherContext } from 'src/utils';
import { areAllPrimitives, toPrimitiveKey } from 'src/utils';

export function toContainAllValues<E = unknown>(this: MatcherContext, actual: unknown, expected: readonly E[]) {
  const { printReceived, printExpected, matcherHint } = this.utils;

  const customTesters = this.customTesters ?? [];

  let pass = false;
  if (typeof actual === 'object' && actual !== null && !Array.isArray(actual)) {
    const values = Object.values(actual as Record<string, unknown>);
    if (values.length === expected.length) {
      if (customTesters.length === 0 && areAllPrimitives(values) && areAllPrimitives(expected)) {
        const counts = new Map<unknown, number>();
        for (const value of values) {
          const key = toPrimitiveKey(value);
          counts.set(key, (counts.get(key) ?? 0) + 1);
        }
        pass = expected.every(expectedValue => {
          const key = toPrimitiveKey(expectedValue);
          const count = counts.get(key) ?? 0;
          if (count === 0) {
            return false;
          }
          counts.set(key, count - 1);
          return true;
        });
      } else {
        const equalityTesters = [...customTesters, this.utils.iterableEquality];
        const remaining = [...values];
        pass = expected.every(expectedValue => {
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
          `  ${printExpected(expected)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`
        : matcherHint('.toContainAllValues') +
          '\n\n' +
          'Expected object to contain all values:\n' +
          `  ${printExpected(expected)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`,
  };
}
