import { printDiffOrStringify } from 'jest-matcher-utils';
import type { MatcherContext } from 'src/utils';

function parseJSON(received: unknown): unknown {
  if (typeof received === 'string') {
    try {
      return JSON.parse(received);
    } catch {
      return undefined;
    }
  }
  return undefined;
}

/**
 * Matches a JSON string whose parsed value deeply equals the expected value, which may contain asymmetric matchers.
 */
export function jsonMatching(this: MatcherContext, received: unknown, expected: unknown) {
  const { matcherHint, printExpected, printReceived } = this.utils;
  const parsed = parseJSON(received);

  if (parsed === undefined) {
    return {
      pass: false,
      message: () =>
        `${matcherHint('.jsonMatching')}\n\nExpected a valid JSON string.\nReceived: ${printReceived(received)}`,
    };
  }

  const pass = this.equals(parsed, expected, this.customTesters);

  return {
    pass,
    message: () => {
      if (pass) {
        return (
          `${matcherHint('.not.jsonMatching')}\n\n` +
          `Expected: not ${printExpected(expected)}\nReceived:     ${printReceived(parsed)}`
        );
      }

      const diff = printDiffOrStringify(expected, parsed, 'Expected', 'Received', Boolean(this.expand));
      return `${matcherHint('.jsonMatching')}\n\n${diff}`;
    },
  };
}
