import { printDiffOrStringify } from 'jest-matcher-utils';
import type { MatcherContext, NonStringIterable } from 'src/utils';
import { toArray } from 'src/utils';

const findMemberDiff = (
  equals: (a: unknown, b: unknown) => boolean,
  actual: readonly unknown[],
  expected: readonly unknown[],
  stopOnFirstMissing = false,
) => {
  const extra = [...actual];
  const missing: unknown[] = [];

  for (const expectedItem of expected) {
    const index = extra.findIndex(actualItem => equals(expectedItem, actualItem));
    if (index === -1) {
      missing.push(expectedItem);
      if (stopOnFirstMissing) {
        break;
      }
    } else {
      extra.splice(index, 1);
    }
  }

  return { missing, extra };
};

/**
 * Use `.toIncludeSameMembers` when checking if two `Array`s or non-string `Iterable`s contain equal values, in any order.
 */
export function toIncludeSameMembers<E = unknown>(
  this: MatcherContext,
  actual: unknown,
  expected: NonStringIterable<E>,
) {
  const { printReceived, printExpected, matcherHint } = this.utils;

  const equalityTesters = [...(this.customTesters ?? []), this.utils.iterableEquality];
  const equals = (a: unknown, b: unknown) => this.equals(a, b, equalityTesters);
  const actualArray = toArray(actual);
  const expectedArray = actualArray && toArray(expected);
  const bothIterables = actualArray != null && expectedArray != null;

  let memberDiff: { missing: unknown[]; extra: unknown[] } | undefined;
  let pass = false;
  if (bothIterables && actualArray.length === expectedArray.length) {
    memberDiff = findMemberDiff(equals, actualArray, expectedArray, Boolean(this.isNot));
    pass = memberDiff.missing.length === 0;
  }

  return {
    pass,
    message: () => {
      if (pass) {
        return (
          matcherHint('.not.toIncludeSameMembers') +
          '\n\n' +
          'Expected list to not exactly match the members of:\n' +
          `  ${printExpected(expected)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`
        );
      }

      if (!bothIterables) {
        return (
          matcherHint('.toIncludeSameMembers') +
          '\n\n' +
          'Expected list to have the following members and no more:\n' +
          `  ${printExpected(expected)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`
        );
      }

      const { missing, extra } = memberDiff ?? findMemberDiff(equals, actualArray, expectedArray);

      if (missing.length === 0) {
        return (
          matcherHint('.toIncludeSameMembers') +
          '\n\n' +
          'Expected list to have the same members.\n\n' +
          `Extra:\n  ${printReceived(extra)}`
        );
      }

      if (extra.length === 0) {
        return (
          matcherHint('.toIncludeSameMembers') +
          '\n\n' +
          'Expected list to have the same members.\n\n' +
          `Missing:\n  ${printExpected(missing)}`
        );
      }

      return (
        matcherHint('.toIncludeSameMembers') +
        '\n\n' +
        'Expected list to have the same members.\n\n' +
        printDiffOrStringify(missing, extra, 'Missing', 'Extra', Boolean(this.expand))
      );
    },
  };
}
