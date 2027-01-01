import type { MatcherContext } from 'src/utils';

function includesAllSubstrings(actual: string, substrings: readonly string[]): boolean {
  for (let index = 0; index < substrings.length; index++) {
    if (!Object.hasOwn(substrings, index)) return false;
    const substring = substrings[index];
    if (typeof substring !== 'string' || !actual.includes(substring)) return false;
  }
  return true;
}

/**
 * Use `.toIncludeMultiple` when checking if a `String` includes all of the given substrings.
 */
export function toIncludeMultiple(this: MatcherContext, actual: unknown, substrings: readonly string[]) {
  const { printReceived, printExpected, matcherHint } = this.utils;

  const pass = typeof actual === 'string' && Array.isArray(substrings) && includesAllSubstrings(actual, substrings);

  return {
    pass,
    message: () =>
      pass
        ? matcherHint('.not.toIncludeMultiple') +
          '\n\n' +
          'Expected string to not contain all substrings: \n' +
          `  ${printExpected(substrings)}\n` +
          'Received: \n' +
          `  ${printReceived(actual)}`
        : matcherHint('.toIncludeMultiple') +
          '\n\n' +
          'Expected string to contain all substrings: \n' +
          `  ${printExpected(substrings)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`,
  };
}
