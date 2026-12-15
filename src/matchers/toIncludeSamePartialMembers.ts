import type { MatcherContext, NonStringIterable } from 'src/utils';
import { containsEntry, toArray } from '../utils';

export function toIncludeSamePartialMembers<E = unknown>(
  this: MatcherContext,
  actual: unknown,
  expected: NonStringIterable<E>,
) {
  const { printReceived, printExpected, matcherHint } = this.utils;

  const equalityTesters = [...(this.customTesters ?? []), this.utils.iterableEquality];

  const pass = predicate((a, b) => this.equals(a, b, equalityTesters), actual, expected);

  return {
    pass,
    message: () =>
      pass
        ? matcherHint('.not.toIncludeSamePartialMembers') +
          '\n\n' +
          'Expected list to not exactly match the partial members of:\n' +
          `  ${printExpected(expected)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`
        : matcherHint('.toIncludeSamePartialMembers') +
          '\n\n' +
          'Expected list to have the following partial members and no more:\n' +
          `  ${printExpected(expected)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`,
  };
}

const predicate = (equals: (a: unknown, b: unknown) => boolean, actual: unknown, expected: unknown) => {
  const actualArray = toArray(actual);
  const expectedArray = actualArray && toArray(expected);

  if (actualArray == null || expectedArray == null || actualArray.length !== expectedArray.length) {
    return false;
  }

  const remaining = expectedArray.reduce<readonly unknown[] | null>((remaining, expectedPartial) => {
    if (remaining === null) {
      return remaining;
    }

    const index = remaining.findIndex(actualValue =>
      Object.entries(expectedPartial as object).every(entry => containsEntry(equals, actualValue, entry)),
    );

    if (index === -1) {
      return null;
    }

    return remaining.slice(0, index).concat(remaining.slice(index + 1));
  }, actualArray);

  return !!remaining && remaining.length === 0;
};
