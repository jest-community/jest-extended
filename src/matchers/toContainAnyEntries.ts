import type { MatcherContext } from 'src/utils';
import { containsEntry, isObject } from 'src/utils';

/**
 * Use `.toContainAnyEntries` when checking if an object contains at least one of the provided entries.
 */
export function toContainAnyEntries<E = unknown>(
  this: MatcherContext,
  actual: unknown,
  expected: readonly (readonly [keyof E, E[keyof E]])[],
) {
  const { printReceived, printExpected, matcherHint } = this.utils;

  const equalityTesters = [...(this.customTesters ?? []), this.utils.iterableEquality];

  let pass = false;
  if (isObject(actual)) {
    const equals = (a: unknown, b: unknown) => this.equals(a, b, equalityTesters);
    pass = expected.some(entry => containsEntry(equals, actual, entry));
  }

  return {
    pass,
    message: () =>
      pass
        ? matcherHint('.not.toContainAnyEntries') +
          '\n\n' +
          'Expected object to not contain any of the provided entries:\n' +
          `  ${printExpected(expected)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`
        : matcherHint('.toContainAnyEntries') +
          '\n\n' +
          'Expected object to contain any of the provided entries:\n' +
          `  ${printExpected(expected)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`,
  };
}
