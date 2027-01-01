import type { MatcherContext } from 'src/utils';

/**
 * Use `.toChangeTo` when checking if a value changed to a specific value.
 */
export function toChangeTo<E = unknown>(this: MatcherContext, mutator: () => unknown | void, checker: () => E, to: E) {
  const { printExpected, printReceived, matcherHint } = this.utils;

  const before = checker();

  if (before === to) {
    return {
      pass: false,
      message: () =>
        `${matcherHint('.toChangeTo', 'received', '')}\n\nCannot expect a value to change to its original state, received:  ${printReceived(before)}`,
    };
  }

  mutator();
  const received = checker();

  const pass = received !== before && received === to;
  return {
    pass,
    message: () =>
      pass
        ? `${matcherHint('.not.toChangeTo', 'received', '')}\n\nExpected value to not change to ${printExpected(to)}, received:\n  ${printReceived(received)}`
        : `${matcherHint('.toChangeTo', 'received', '')}\n\nExpected value to change to ${printExpected(to)}, received:\n  ${printReceived(received)}`,
  };
}
