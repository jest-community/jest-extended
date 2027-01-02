import type { MatcherContext } from 'src/utils';
import { createPartialMatcher } from 'src/utils';

/**
 * Use `.toPartiallyContain` when checking if any array value matches the partial member.
 */
export function toPartiallyContain<E = unknown>(this: MatcherContext, actual: unknown, member: E) {
  const { printReceived, printExpected, matcherHint } = this.utils;

  const equalityTesters = [...(this.customTesters ?? []), this.utils.iterableEquality];
  const equals = (a: unknown, b: unknown) => this.equals(a, b, equalityTesters);

  const pass = Array.isArray(actual) && actual.some(createPartialMatcher(equals, member));

  return {
    pass,
    message: () =>
      pass
        ? matcherHint('.not.toPartiallyContain') +
          '\n\n' +
          'Expected array not to partially contain:\n' +
          `  ${printExpected(member)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`
        : matcherHint('.toPartiallyContain') +
          '\n\n' +
          'Expected array to partially contain:\n' +
          `  ${printExpected(member)}\n` +
          'Received:\n' +
          `  ${printReceived(actual)}`,
  };
}
