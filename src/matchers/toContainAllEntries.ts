import type { MatcherContext } from 'src/utils';
import { containsEntry } from 'src/utils';

export function toContainAllEntries<E = unknown>(
  this: MatcherContext,
  actual: unknown,
  expected: readonly (readonly [keyof E, E[keyof E]])[],
): {
  pass: boolean;
  message: () => string;
} {
  const { printReceived, printExpected, matcherHint } = this.utils;

  const equalityTesters = [...(this.customTesters ?? []), this.utils.iterableEquality];

  let pass = false;
  if (typeof actual === 'object' && actual !== null && !Array.isArray(actual)) {
    const entries = Object.entries(actual as Record<string, unknown>);
    const equals = (a: unknown, b: unknown) => this.equals(a, b, equalityTesters);
    pass =
      expected.length === entries.length &&
      expected.every(entry => containsEntry(equals, actual, entry)) &&
      entries.every(([key]) => expected.some(([expectedKey]) => String(expectedKey) === key));
  }

  return {
    pass,
    message: () =>
      pass
        ? matcherHint('.not.toContainAllEntries') +
          '\n\n' +
          'Expected object to not only contain all of the given entries:\n' +
          `  ${printExpected(expected)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`
        : matcherHint('.toContainAllEntries') +
          '\n\n' +
          'Expected object to only contain all of the given entries:\n' +
          `  ${printExpected(expected)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`,
  };
}
