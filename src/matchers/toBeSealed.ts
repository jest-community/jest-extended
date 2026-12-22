import type { MatcherContext } from 'src/utils';

/**
 * Use `.toBeSealed` when checking if an object is sealed.
 */
export function toBeSealed(this: MatcherContext, actual: unknown) {
  const { matcherHint } = this.utils;

  const pass = Object.isSealed(actual);

  return {
    pass,
    message: () =>
      pass
        ? matcherHint('.not.toBeSealed', 'received', '') + '\n\nExpected object to be not sealed'
        : matcherHint('.toBeSealed', 'received', '') + '\n\nExpected object to not sealed',
  };
}
