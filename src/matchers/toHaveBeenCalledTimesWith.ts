import type { MatcherContext } from 'src/utils';
import { isJestMockOrSpy } from 'src/utils';

/**
 * Use `.toHaveBeenCalledTimesWith` to check if a `Mock` was called a specific number of times with the expected arguments.
 */
export function toHaveBeenCalledTimesWith(
  this: MatcherContext,
  received: unknown,
  times: number,
  ...expected: unknown[]
) {
  const { printReceived, printExpected, printWithType, matcherHint } = this.utils;

  if (!isJestMockOrSpy(received)) {
    return {
      pass: false,
      message: () =>
        matcherHint('.toHaveBeenCalledTimesWith', 'received', 'times, ...expected') +
        '\n\n' +
        `Matcher error: ${printReceived('received')} must be a mock or spy function` +
        '\n\n' +
        printWithType('Received', received, printReceived),
    };
  }

  if (!Number.isInteger(times) || times < 0) {
    return {
      pass: false,
      message: () =>
        matcherHint('.toHaveBeenCalledTimesWith', 'received', 'times, ...expected') +
        '\n\n' +
        `Matcher error: ${printExpected('times')} must be a non-negative integer` +
        '\n\n' +
        printWithType('Expected', times, printExpected),
    };
  }

  const equalityTesters = [...(this.customTesters ?? []), this.utils.iterableEquality];
  const matchingCalls = received.mock.calls.filter(call => this.equals(expected, call, equalityTesters));
  const pass = matchingCalls.length === times;

  return {
    pass,
    message: () =>
      pass
        ? matcherHint('.not.toHaveBeenCalledTimesWith', 'received', 'times, ...expected') +
          '\n\n' +
          `Expected mock function not to have been called ${printExpected(times)} times with:\n` +
          `  ${printExpected(expected)}\n` +
          'Received:\n' +
          `  ${printReceived(matchingCalls.length)} matching calls`
        : matcherHint('.toHaveBeenCalledTimesWith', 'received', 'times, ...expected') +
          '\n\n' +
          `Expected mock function to have been called ${printExpected(times)} times with:\n` +
          `  ${printExpected(expected)}\n` +
          'Received:\n' +
          `  ${printReceived(matchingCalls.length)} matching calls (${printReceived(received.mock.calls.length)} total calls)`,
    actual: received,
  };
}
