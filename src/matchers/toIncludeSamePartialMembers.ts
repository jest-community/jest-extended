import type { MatcherContext, NonStringIterable } from 'src/utils';
import { containsEntry, toArray } from '../utils';

/**
 * Use `.toIncludeSamePartialMembers` when checking if an `Array` or non-string `Iterable` contains exactly the same partial members as a given set, in any order.
 */
export function toIncludeSamePartialMembers<E = unknown>(
  this: MatcherContext,
  actual: unknown,
  expected: NonStringIterable<E>,
) {
  const { printReceived, printExpected, matcherHint } = this.utils;

  const equalityTesters = [...(this.customTesters ?? []), this.utils.iterableEquality];
  const equals = (a: unknown, b: unknown) => this.equals(a, b, equalityTesters);

  const pass = predicate(equals, actual, expected);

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

  const used = new Uint8Array(actualArray.length);

  for (const expectedPartial of expectedArray) {
    const entries = Object.entries(expectedPartial as object);
    let matchedIndex = -1;

    for (let i = 0; i < actualArray.length; i++) {
      if (!used[i] && entries.every(entry => containsEntry(equals, actualArray[i], entry))) {
        matchedIndex = i;
        break;
      }
    }

    if (matchedIndex === -1) {
      return false;
    }

    used[matchedIndex] = 1;
  }

  return true;
};
