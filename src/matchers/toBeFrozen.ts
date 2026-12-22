import type { MatcherContext } from 'src/utils';

/**
 * Use `.toBeFrozen` when checking if an object is frozen.
 */
export function toBeFrozen(this: MatcherContext, actual: unknown) {
  const { matcherHint } = this.utils;

  const pass = Object.isFrozen(actual);

  return {
    pass,
    message: () =>
      pass
        ? matcherHint('.not.toBeFrozen', 'received', '') + '\n\nExpected object to not be frozen'
        : matcherHint('.toBeFrozen', 'received', '') + '\n\nExpected object to be frozen',
  };
}
