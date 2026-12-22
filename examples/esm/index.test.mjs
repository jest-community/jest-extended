import { describe, expect, jest, test } from '@jest/globals';

describe('jest-extended/jest-globals in Jest ESM mode', () => {
  test('extends expect from @jest/globals when injectGlobals is false', () => {
    expect(globalThis.expect).toBeUndefined();
    expect([1, 2]).toIncludeSameMembers([2, 1]);
    expect('hello').toStartWith('he');
    expect('hello').toEqual(expect.toBeString());
  });

  test('works with mocks from @jest/globals', () => {
    const first = jest.fn();
    const second = jest.fn();

    first();
    second();

    expect(first).toHaveBeenCalledBefore(second);
  });
});
