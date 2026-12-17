import type { MatcherContext, NonStringIterable } from 'src/utils';
import { areAllPrimitives, contains, toArray, toPrimitiveKey } from 'src/utils';

/**
 * Use `.toIncludeAllMembers` when checking if an `Array` or non-string `Iterable` contains all of the same members of a given set.
 */
export function toIncludeAllMembers<E = unknown>(this: MatcherContext, actual: unknown, members: NonStringIterable<E>) {
  const { printReceived, printExpected, matcherHint } = this.utils;

  const customTesters = this.customTesters ?? [];
  const actualArray = toArray(actual);
  const expectedArray = actualArray && toArray(members);

  let pass = false;
  if (actualArray != null && expectedArray != null) {
    if (customTesters.length === 0 && areAllPrimitives(actualArray) && areAllPrimitives(expectedArray)) {
      const actualSet = new Set(actualArray.map(toPrimitiveKey));
      pass = expectedArray.every(val => actualSet.has(toPrimitiveKey(val)));
    } else {
      const equalityTesters = [...customTesters, this.utils.iterableEquality];
      const equals = (a: unknown, b: unknown) => this.equals(a, b, equalityTesters);
      pass = expectedArray.every(val => contains(equals, actualArray, val));
    }
  }

  return {
    pass,
    message: () =>
      pass
        ? matcherHint('.not.toIncludeAllMembers') +
          '\n\n' +
          'Expected list to not have all of the following members:\n' +
          `  ${printExpected(members)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`
        : matcherHint('.toIncludeAllMembers') +
          '\n\n' +
          'Expected list to have all of the following members:\n' +
          `  ${printExpected(members)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`,
  };
}
