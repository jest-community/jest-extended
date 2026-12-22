import type { MatcherContext } from 'src/utils';
import { contains, isObject } from 'src/utils';

/**
 * Use `.toContainAllKeys` when checking if an object only contains all of the provided keys.
 */
export function toContainAllKeys<E = unknown>(
  this: MatcherContext,
  actual: unknown,
  keys: readonly (keyof E | string)[],
) {
  const { printExpected, printReceived, matcherHint } = this.utils;

  let pass = false;
  let objectKeys: string[] | undefined;
  if (isObject(actual)) {
    const actualKeys = Object.keys(actual);
    objectKeys = actualKeys;
    if (actualKeys.length === keys.length) {
      if (!this.customTesters?.length && keys.every(key => typeof key === 'string')) {
        const expectedSet = new Set(keys);
        pass = expectedSet.size === actualKeys.length && actualKeys.every(key => expectedSet.has(key));
      } else {
        pass =
          keys.every(key => contains((a, b) => this.equals(a, b, this.customTesters), actualKeys, key)) &&
          actualKeys.every(objectKey => keys.some(key => this.equals(objectKey, key, this.customTesters)));
      }
    }
  }

  return {
    pass,
    message: () => {
      const received = objectKeys ?? actual;
      return pass
        ? matcherHint('.not.toContainAllKeys') +
            '\n\n' +
            'Expected object to not contain all keys:\n' +
            `  ${printExpected(keys)}\n` +
            'Received:\n' +
            `  ${printReceived(received)}`
        : matcherHint('.toContainAllKeys') +
            '\n\n' +
            'Expected object to contain all keys:\n' +
            `  ${printExpected(keys)}\n` +
            'Received:\n' +
            `  ${printReceived(received)}`;
    },
  };
}
