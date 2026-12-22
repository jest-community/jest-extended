import type { MatcherContext, NonStringIterable } from 'src/utils';
import { contains, toArray } from 'src/utils';

/**
 * Use `.toIncludeAllMembers` when checking if an `Array` or non-string `Iterable` contains all of the same members of a given set.
 */
export function toIncludeAllMembers<E = unknown>(
  this: MatcherContext,
  actual: unknown,
  expected: NonStringIterable<E>,
) {
  const { printReceived, printExpected, matcherHint } = this.utils;

  const equalityTesters = [...(this.customTesters ?? []), this.utils.iterableEquality];
  const actualArray = toArray(actual);
  const expectedArray = actualArray && toArray(expected);

  const pass =
    actualArray != null &&
    expectedArray != null &&
    expectedArray.every(val => contains((a, b) => this.equals(a, b, equalityTesters), actualArray, val));

  return {
    pass,
    message: () =>
      pass
        ? matcherHint('.not.toIncludeAllMembers') +
          '\n\n' +
          'Expected list to not have all of the following members:\n' +
          `  ${printExpected(expected)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`
        : matcherHint('.toIncludeAllMembers') +
          '\n\n' +
          'Expected list to have all of the following members:\n' +
          `  ${printExpected(expected)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`,
  };
}
