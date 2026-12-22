import { expect, jest } from '@jest/globals';
import { describe, expect as expectType, test } from 'tstyche';
import matchers from '../../types/index.js';
import type { Jest27Expect } from '../../types/index.js';

describe('@jest/globals imported expect', () => {
  test('does not rely on ambient Jest globals', () => {
    // @ts-expect-error Element implicitly has an 'any' type because type 'typeof globalThis' has no index signature
    void globalThis.expect;
  });

  test('supports expect.extend(matchers) and augmented matchers', () => {
    expect.extend(matchers);

    expectType(expect([1]).toIncludeSameMembers([1])).type.toBe<void>();
    expectType(expect([1]).not.toBeEmpty()).type.toBe<void>();
    expectType(expect(jest.fn()).toHaveBeenCalledBefore(jest.fn())).type.toBe<void>();
    expectType(expect(jest.fn()).toHaveBeenCalledAfter(jest.fn())).type.toBe<void>();
    expectType(expect(Promise.resolve('value')).resolves.not.toBeEmpty()).type.toBe<Promise<void>>();
    expectType(expect(Promise.reject('value')).rejects.toBeString()).type.toBe<Promise<void>>();
    expectType(expect({ a: 1 }).toContainEntry<{ a: number }>(['a', 1])).type.toBe<void>();

    expect({ a: 'hello' }).toEqual({ a: expect.toBeString() });
    expect({ a: 1 }).toEqual({ a: expect.not.toBeString() });
  });

  test('rejects invalid imported expect usage', () => {
    expectType(expect('hello').toStartWith).type.not.toBeCallableWith(123);

    // @ts-expect-error Property 'anything' does not exist
    expect.not.anything();
    // @ts-expect-error Property 'toBeStrng' does not exist
    expect.toBeStrng();
    // @ts-expect-error Property 'toBeStrng' does not exist
    expect('hello').toBeStrng();
  });
});

describe('Jest27Expect helper type', () => {
  test('adds sync, negated, async, and asymmetric matchers', () => {
    const expect27 = expect as Jest27Expect<typeof expect>;

    expectType(expect27([1]).toIncludeSameMembers([1])).type.toBe<void>();
    expectType(expect27([1]).not.toBeEmpty()).type.toBe<void>();
    expectType(expect27(jest.fn()).toHaveBeenCalledBefore(jest.fn())).type.toBe<void>();
    expectType(expect27(Promise.resolve('value')).resolves.toBeString()).type.toBe<Promise<void>>();
    expectType(expect27(Promise.resolve('value')).resolves.not.toBeEmpty()).type.toBe<Promise<void>>();
    expectType(expect27(Promise.reject('value')).rejects.toBeString()).type.toBe<Promise<void>>();
    expectType(expect27(Promise.reject('value')).rejects.not.toBeEmpty()).type.toBe<Promise<void>>();

    expect27({ a: 'hello' }).toEqual({ a: expect27.toBeString() });
    expect27({ a: 1 }).toEqual({ a: expect27.not.toBeString() });

    expectType(expect27('hello').toStartWith).type.not.toBeCallableWith(123);
    // @ts-expect-error Property 'anything' does not exist
    expect27.not.anything();
  });
});
