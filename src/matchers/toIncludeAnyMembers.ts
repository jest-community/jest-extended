import type { MatcherContext, NonStringIterable } from 'src/utils';
import { areAllPrimitives, contains, toArray, toPrimitiveKey } from 'src/utils';

export function toIncludeAnyMembers<E = unknown>(
  this: MatcherContext,
  actual: unknown,
  expected: NonStringIterable<E>,
) {
  const { printReceived, printExpected, matcherHint } = this.utils;

  const customTesters = this.customTesters ?? [];
  const actualArray = toArray(actual);
  const expectedArray = actualArray && toArray(expected);

  let pass = false;
  if (actualArray != null && expectedArray != null) {
    if (customTesters.length === 0 && areAllPrimitives(actualArray) && areAllPrimitives(expectedArray)) {
      const actualSet = new Set(actualArray.map(toPrimitiveKey));
      pass = expectedArray.some(member => actualSet.has(toPrimitiveKey(member)));
    } else {
      const equalityTesters = [...customTesters, this.utils.iterableEquality];
      const equals = (a: unknown, b: unknown) => this.equals(a, b, equalityTesters);
      pass = expectedArray.some(member => contains(equals, actualArray, member));
    }
  }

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
