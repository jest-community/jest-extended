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
  const { printReceived: print, matcherHint: hint } = this.utils;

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

  const passMessage = `
${hint('.not.toChangeBy', 'received', '')}\n\nExpected value to not change by ${expected}, received:\n  ${print(received)}
`.trim();
  const failMessage = `
${hint('.toChangeBy', 'received', '')}\n\nExpected value to change by ${expected}, received:\n  ${print(received)}
`.trim();

  const pass = received === expected;
  return { pass, message: () => (pass ? passMessage : failMessage) };
}
