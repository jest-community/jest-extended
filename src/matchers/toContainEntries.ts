import type { MatcherContext } from 'src/utils';
import { containsEntry, isObject } from 'src/utils';

/**
 * Use `.toContainEntries` when checking if an object contains all of the provided entries.
 */
export function toContainEntries<E = unknown>(
  this: MatcherContext,
  actual: unknown,
  expected: readonly (readonly [keyof E, E[keyof E]])[],
) {
  const { printReceived, printExpected, matcherHint } = this.utils;

  const equalityTesters = [...(this.customTesters ?? []), this.utils.iterableEquality];

  const pass =
    isObject(actual) &&
    expected.every(entry => containsEntry((a, b) => this.equals(a, b, equalityTesters), actual, entry));

  return {
    pass,
    message: () =>
      pass
        ? matcherHint('.not.toContainEntries') +
          '\n\n' +
          'Expected object to not contain all of the given entries:\n' +
          `  ${printExpected(expected)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`
        : matcherHint('.toContainEntries') +
          '\n\n' +
          'Expected object to contain all of the given entries:\n' +
          `  ${printExpected(expected)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`,
  };
}
