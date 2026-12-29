import type { MatcherContext } from 'src/utils';

/**
 * Use `.toChangeBy` when checking if a value changed by an amount.
 */
export function toChangeBy(
  this: MatcherContext,
  mutator: () => unknown | void,
  checker: () => number | bigint,
  by?: number | bigint,
) {
  const { printExpected, printReceived, matcherHint } = this.utils;

  const before = checker();
  mutator();
  const after = checker();

  let received;
  if (typeof before === 'bigint' && typeof after === 'bigint') {
    received = after - before;
  } else {
    received = Number(after) - Number(before);
  }

  const expected = by === undefined ? (typeof received === 'bigint' ? 1n : 1) : by;

  const pass = received === expected;
  return {
    pass,
    message: () =>
      pass
        ? `${matcherHint('.not.toChangeBy', 'received', '')}\n\nExpected value to not change by ${printExpected(expected)}, received:\n  ${printReceived(received)}`
        : `${matcherHint('.toChangeBy', 'received', '')}\n\nExpected value to change by ${printExpected(expected)}, received:\n  ${printReceived(received)}`,
  };
}
