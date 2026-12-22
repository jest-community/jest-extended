import type { MatcherContext } from 'src/utils';
import { isJestMockOrSpy } from 'src/utils';

/**
 * Use `.toHaveBeenCalledOnce` to check if a `Mock` was called exactly one time.
 */
export function toHaveBeenCalledOnce(this: MatcherContext, actual: unknown) {
  const { printReceived, printWithType, matcherHint } = this.utils;

  if (!isJestMockOrSpy(actual)) {
    return {
      pass: false,
      message: () =>
        matcherHint('.toHaveBeenCalledOnce') +
        '\n\n' +
        `Matcher error: ${printReceived('received')} must be a mock or spy function` +
        '\n\n' +
        printWithType('Received', actual, printReceived),
    };
  }

  const pass = actual.mock.calls.length === 1;

  return {
    pass,
    message: () =>
      pass
        ? matcherHint('.not.toHaveBeenCalledOnce') +
          '\n\n' +
          'Expected mock function to have been called any amount of times but one, but it was called exactly once.'
        : matcherHint('.toHaveBeenCalledOnce') +
          '\n\n' +
          'Expected mock function to have been called exactly once, but it was called:\n' +
          `  ${printReceived(actual.mock.calls.length)} times`,
    actual: actual,
  };
}
