import type { MatcherContext, NonStringIterable } from 'src/utils';
import { containsEntry, toArray } from 'src/utils';

/**
 * Use `.toIncludeAllPartialMembers` when checking if an `Array` or non-string `Iterable` contains all of the same partial members of a given set.
 */
export function toIncludeAllPartialMembers<E = unknown>(
  this: MatcherContext,
  actual: unknown,
  expected: NonStringIterable<E>,
) {
  const { printReceived, printExpected, matcherHint } = this.utils;

  const equalityTesters = [...(this.customTesters ?? []), this.utils.iterableEquality];
  const equals = (a: unknown, b: unknown) => this.equals(a, b, equalityTesters);
  const actualArray = toArray(actual);
  const expectedArray = actualArray && toArray(expected);

  const pass =
    actualArray != null &&
    expectedArray != null &&
    expectedArray.every(partial => {
      const entries = Object.entries(partial as object);
      return actualArray.some(value => entries.every(entry => containsEntry(equals, value, entry)));
    });

  return {
    pass,
    message: () =>
      pass
        ? matcherHint('.not.toIncludeAllPartialMembers') +
          '\n\n' +
          'Expected list to not have all of the following partial members:\n' +
          `  ${printExpected(expected)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`
        : matcherHint('.toIncludeAllPartialMembers') +
          '\n\n' +
          'Expected list to have all of the following partial members:\n' +
          `  ${printExpected(expected)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`,
  };
}
