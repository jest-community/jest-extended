import { printDiffOrStringify } from 'jest-matcher-utils';
import type { MatcherContext, NonStringIterable } from 'src/utils';
import { areAllPrimitives, toArray, toSameValueKey } from 'src/utils';

const findMemberDiff = (
  equals: (a: unknown, b: unknown) => boolean,
  actual: readonly unknown[],
  expected: readonly unknown[],
  stopOnFirstMissing: boolean,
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

const findPrimitiveMemberDiff = (
  actual: readonly unknown[],
  expected: readonly unknown[],
  stopOnFirstMissing: boolean,
) => {
  const counts = new Map<unknown, number>();
  for (const item of actual) {
    const key = toSameValueKey(item);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  const matchedCounts = new Map<unknown, number>();
  const missing: unknown[] = [];

  for (const expectedItem of expected) {
    const key = toSameValueKey(expectedItem);
    const count = counts.get(key) ?? 0;
    if (count === 0) {
      missing.push(expectedItem);
      if (stopOnFirstMissing) {
        return { missing, extra: [] };
      }
    } else {
      counts.set(key, count - 1);
      matchedCounts.set(key, (matchedCounts.get(key) ?? 0) + 1);
    }
  }

  if (missing.length === 0 && actual.length === expected.length) {
    return { missing, extra: [] };
  }

  const extra: unknown[] = [];
  for (const actualItem of actual) {
    const key = toSameValueKey(actualItem);
    const matched = matchedCounts.get(key) ?? 0;
    if (matched > 0) {
      matchedCounts.set(key, matched - 1);
    } else {
      extra.push(actualItem);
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
  members: NonStringIterable<E>,
) {
  const { printReceived, printExpected, matcherHint } = this.utils;

  const customTesters = this.customTesters ?? [];
  const actualArray = toArray(actual);
  const expectedArray = actualArray && toArray(members);
  const bothIterables = actualArray != null && expectedArray != null;
  const usePrimitiveFastPath =
    bothIterables && customTesters.length === 0 && areAllPrimitives(actualArray) && areAllPrimitives(expectedArray);

  const computeDiff = (stopOnFirstMissing = false) => {
    if (usePrimitiveFastPath) {
      return findPrimitiveMemberDiff(actualArray, expectedArray, stopOnFirstMissing);
    }
    const equalityTesters = [...customTesters, this.utils.iterableEquality];
    const equals = (a: unknown, b: unknown) => this.equals(a, b, equalityTesters);
    return findMemberDiff(equals, actualArray!, expectedArray!, stopOnFirstMissing);
  };

  let memberDiff: { missing: unknown[]; extra: unknown[] } | undefined;
  let pass = false;
  if (bothIterables && actualArray.length === expectedArray.length) {
    memberDiff = computeDiff(Boolean(this.isNot));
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
          `  ${printExpected(members)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`
        );
      }

      if (!bothIterables) {
        return (
          matcherHint('.toIncludeSameMembers') +
          '\n\n' +
          'Expected list to have the following members and no more:\n' +
          `  ${printExpected(members)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`
        );
      }

      const { missing, extra } = memberDiff ?? computeDiff();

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
