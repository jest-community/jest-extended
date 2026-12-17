import type { MatcherContext } from 'src/utils';
import { contains } from 'src/utils';

export function toContainAllKeys<E = unknown>(
  this: MatcherContext,
  actual: unknown,
  expected: readonly (keyof E | string)[],
) {
  const { printExpected, printReceived, matcherHint } = this.utils;

  let pass = false;
  let objectKeys: string[] | undefined;
  if (typeof actual === 'object' && actual !== null && !Array.isArray(actual)) {
    const keys = Object.keys(actual as Record<string, unknown>);
    objectKeys = keys;
    if (keys.length === expected.length) {
      if (!this.customTesters?.length && expected.every(key => typeof key === 'string')) {
        const expectedSet = new Set(expected);
        pass = expectedSet.size === keys.length && keys.every(key => expectedSet.has(key));
      } else {
        pass =
          expected.every(key => contains((a, b) => this.equals(a, b, this.customTesters), keys, key)) &&
          keys.every(objectKey => expected.some(key => this.equals(objectKey, key, this.customTesters)));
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
            `  ${printExpected(expected)}\n` +
            'Received:\n' +
            `  ${printReceived(received)}`
        : matcherHint('.toContainAllKeys') +
            '\n\n' +
            'Expected object to contain all keys:\n' +
            `  ${printExpected(expected)}\n` +
            'Received:\n' +
            `  ${printReceived(received)}`;
    },
  };
}
