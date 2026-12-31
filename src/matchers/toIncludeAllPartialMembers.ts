import type { MatcherContext, NonStringIterable } from 'src/utils';
import { matchesPartial, toArray } from 'src/utils';

/**
 * Use `.toIncludeAllPartialMembers` when checking if an `Array` or non-string `Iterable` contains all of the same partial members of a given set.
 */
export function toIncludeAllPartialMembers<E = unknown>(
  this: MatcherContext,
  actual: unknown,
  members: NonStringIterable<E>,
) {
  const { printReceived, printExpected, matcherHint } = this.utils;

  const equalityTesters = [...(this.customTesters ?? []), this.utils.iterableEquality];
  const equals = (a: unknown, b: unknown) => this.equals(a, b, equalityTesters);
  const actualArray = toArray(actual);
  const expectedArray = actualArray && toArray(members);

  const pass =
    actualArray != null &&
    expectedArray != null &&
    expectedArray.every(partial => actualArray.some(value => matchesPartial(equals, partial, value)));

  return {
    pass,
    message: () =>
      pass
        ? matcherHint('.not.toIncludeAllPartialMembers') +
          '\n\n' +
          'Expected list to not have all of the following partial members:\n' +
          `  ${printExpected(members)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`
        : matcherHint('.toIncludeAllPartialMembers') +
          '\n\n' +
          'Expected list to have all of the following partial members:\n' +
          `  ${printExpected(members)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`,
  };
}
