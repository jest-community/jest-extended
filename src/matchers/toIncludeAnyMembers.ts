import type { MatcherContext, NonStringIterable } from 'src/utils';
import { contains, toArray } from 'src/utils';

/**
 * Use `.toIncludeAnyMembers` when checking if an `Array` or non-string `Iterable` contains any of the members of a given set.
 */
export function toIncludeAnyMembers<E = unknown>(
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
    expectedArray.some(member => contains((a, b) => this.equals(a, b, equalityTesters), actualArray, member));

  return {
    pass,
    message: () =>
      pass
        ? matcherHint('.not.toIncludeAnyMembers') +
          '\n\n' +
          'Expected list to not include any of the following members:\n' +
          `  ${printExpected(expected)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`
        : matcherHint('.toIncludeAnyMembers') +
          '\n\n' +
          'Expected list to include any of the following members:\n' +
          `  ${printExpected(expected)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`,
  };
}
