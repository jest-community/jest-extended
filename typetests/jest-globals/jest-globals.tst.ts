import '../../jest-globals';
import { expect, jest as jestGlobals } from '@jest/globals';
import { describe, expect as expectType, test } from 'tstyche';

describe('jest-extended/jest-globals declaration', () => {
  test('does not pollute global scope with declare global { namespace jest }', () => {
    // @ts-expect-error Cannot find name 'jest'
    void jest;
    // @ts-expect-error Cannot find namespace 'jest'
    void (null as unknown as jest.Matchers<void>);
    // @ts-expect-error Element implicitly has an 'any' type because type 'typeof globalThis' has no index signature
    void globalThis.expect;
  });

  test('augments @jest/globals expect with sync, async, mock, and asymmetric matchers', () => {
    const first = jestGlobals.fn();
    const second = jestGlobals.fn();

    expectType(expect([1]).toIncludeSameMembers([1])).type.toBe<void>();
    expectType(expect([1]).not.toBeEmpty()).type.toBe<void>();
    expectType(expect('hello').toStartWith('he')).type.toBe<void>();
    expectType(expect({ a: 1 }).toContainEntry<{ a: number }>(['a', 1])).type.toBe<void>();
    expectType(expect(() => {}).toThrowSatisfying<Error>(err => err.message === 'boom')).type.toBe<void>();

    expectType(expect(first).toHaveBeenCalledBefore(second)).type.toBe<void>();
    expectType(expect(second).toHaveBeenCalledAfter(first)).type.toBe<void>();
    expectType(expect(first).toHaveBeenCalledOnce()).type.toBe<void>();
    expectType(expect(first).toHaveBeenCalledTimesWith(2, 'a')).type.toBe<void>();
    expectType(expect(first).toHaveThrown()).type.toBe<void>();

    expectType(expect(Promise.resolve('value')).resolves.not.toBeEmpty()).type.toBe<Promise<void>>();
    expectType(expect(Promise.reject('value')).rejects.toBeString()).type.toBe<Promise<void>>();
    expectType(expect(Promise.resolve(1)).toResolve()).type.toBe<void>();
    expectType(expect(Promise.reject(1)).toReject()).type.toBe<void>();

    expect({ a: 'hello' }).toEqual({ a: expect.toBeString() });
    expect({ a: 1 }).toEqual({ a: expect.not.toBeString() });
    expect({ a: '{"ok":true}' }).toEqual({ a: expect.jsonMatching({ ok: true }) });
    expect({ a: 'hello' }).toEqual({ a: expect.not.toStartWith('bye') });
  });

  test('rejects invalid matchers and wrong argument types', () => {
    expectType(expect('hello').toStartWith).type.not.toBeCallableWith(123);
    expectType(expect([1]).toBeArrayOfSize).type.not.toBeCallableWith('1');
    expectType(expect(jestGlobals.fn()).toHaveBeenCalledBefore).type.not.toBeCallableWith(() => {});
    expectType(expect.not.toStartWith).type.not.toBeCallableWith(123);

    // @ts-expect-error Property 'anything' does not exist
    expect.not.anything();
    // @ts-expect-error Property 'toBeStrng' does not exist
    expect.toBeStrng();
    // @ts-expect-error Property 'toBeStrng' does not exist
    expect('hello').toBeStrng();
    // @ts-expect-error Property 'toBeStrng' does not exist
    expect('hello').not.toBeStrng();
  });
});
