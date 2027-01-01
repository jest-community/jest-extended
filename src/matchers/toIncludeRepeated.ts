import type { MatcherContext } from 'src/utils';

/**
 * Use `.toIncludeRepeated` when checking if a `String` includes the given `String` substring the correct number of times.
 */
export function toIncludeRepeated(this: MatcherContext, actual: unknown, substring: string, occurrences: number) {
  const { printReceived, printExpected, matcherHint } = this.utils;

  if (typeof substring !== 'string' || typeof occurrences !== 'number') {
    return {
      pass: false,
      message: () =>
        matcherHint('.toIncludeRepeated') +
        '\n\nExpected a primitive string substring and a numeric occurrence count.\n' +
        `Received substring: ${printReceived(substring)}\n` +
        `Received occurrence count: ${printReceived(occurrences)}`,
    };
  }

  const pass =
    typeof actual === 'string' &&
    (actual.match(new RegExp(substring.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g')) || []).length === occurrences;

  return {
    pass,
    message: () =>
      pass
        ? matcherHint('.not.toIncludeRepeated') +
          '\n\n' +
          `Expected string to not include repeated ${occurrences} times:\n` +
          `  ${printExpected(substring)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`
        : matcherHint('.toIncludeRepeated') +
          '\n\n' +
          `Expected string to include repeated ${occurrences} times:\n` +
          `  ${printExpected(substring)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`,
  };
}
