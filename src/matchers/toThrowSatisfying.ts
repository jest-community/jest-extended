import type { AsymmetricMatcher, MatcherContext } from 'src/utils';
import { isAsymmetricMatcher } from 'src/utils';

/**
 * Use `.toThrowSatisfying` when checking if a callback function throws an error that satisfies a predicate function or asymmetric matcher.
 */
export function toThrowSatisfying<E = any>(
  this: MatcherContext,
  callbackOrPromiseReturn: () => void,
  predicate: ((error: E) => boolean) | AsymmetricMatcher,
) {
  const { matcherHint, printExpected, printReceived } = this.utils;
  // See https://github.com/facebook/jest/pull/7621#issue-244312550
  const isFromReject = this && this.promise === 'rejects';

  if ((!callbackOrPromiseReturn || typeof callbackOrPromiseReturn !== 'function') && !isFromReject) {
    return {
      pass: false,
      message: () =>
        matcherHint('.toThrowSatisfying', 'function', 'predicate') +
        '\n\n' +
        `Received value must be a function but instead "${callbackOrPromiseReturn}" was found`,
    };
  }

  if (typeof predicate !== 'function' && !isAsymmetricMatcher(predicate)) {
    return {
      pass: false,
      message: () =>
        matcherHint('.toThrowSatisfying', 'function', 'predicate') +
        '\n\n' +
        `Expected predicate to be a function or asymmetric matcher but instead "${predicate}" was found`,
    };
  }

  let didThrow = false;
  let thrown: unknown;

  if (isFromReject) {
    didThrow = true;
    thrown = callbackOrPromiseReturn;
  } else {
    try {
      callbackOrPromiseReturn();
    } catch (e) {
      didThrow = true;
      thrown = e;
    }
  }

  if (!didThrow) {
    return {
      pass: false,
      message: () =>
        matcherHint('.toThrowSatisfying', 'function', 'predicate') +
        '\n\n' +
        'Expected the function to throw an error.\n' +
        "But it didn't throw anything.",
    };
  }

  const pass = Boolean(typeof predicate === 'function' ? predicate(thrown as E) : predicate.asymmetricMatch(thrown));

  return {
    pass,
    message: () =>
      pass
        ? matcherHint('.not.toThrowSatisfying', 'function', 'predicate') +
          '\n\n' +
          'Expected thrown error to not satisfy:\n' +
          `  ${printExpected(predicate)}\n` +
          'Thrown:\n' +
          `  ${printReceived(thrown)}`
        : matcherHint('.toThrowSatisfying', 'function', 'predicate') +
          '\n\n' +
          'Expected thrown error to satisfy:\n' +
          `  ${printExpected(predicate)}\n` +
          'Thrown:\n' +
          `  ${printReceived(thrown)}`,
  };
}
