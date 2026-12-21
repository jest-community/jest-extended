import type { MatcherContext, NonStringIterable } from 'src/utils';
import { containsEntry, matchMembers, toArray } from '../utils';

/**
 * Use `.toIncludeSamePartialMembers` when checking if an `Array` or non-string `Iterable` contains exactly the same partial members as a given set, in any order.
 */
export function toIncludeSamePartialMembers<E = unknown>(
  this: MatcherContext,
  actual: unknown,
  members: NonStringIterable<E>,
) {
  const { printReceived, printExpected, matcherHint } = this.utils;

  const equalityTesters = [...(this.customTesters ?? []), this.utils.iterableEquality];
  const equals = (a: unknown, b: unknown) => this.equals(a, b, equalityTesters);

  const pass = predicate(equals, actual, members);

  return {
    pass,
    message: () =>
      pass
        ? matcherHint('.not.toIncludeSamePartialMembers') +
          '\n\n' +
          'Expected list to not exactly match the partial members of:\n' +
          `  ${printExpected(members)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`
        : matcherHint('.toIncludeSamePartialMembers') +
          '\n\n' +
          'Expected list to have the following partial members and no more:\n' +
          `  ${printExpected(members)}\n` +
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

  const expectedEntries = expectedArray.map(expectedPartial => Object.entries(expectedPartial as object));
  const isPartialMatch = (entries: unknown, value: unknown) =>
    (entries as [string, unknown][]).every(entry => containsEntry(equals, value, entry));
  return matchMembers(expectedEntries, actualArray, isPartialMatch, true).missing.length === 0;
};
