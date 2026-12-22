import { describe, expect as expectType, test } from 'tstyche';
import { expect, type Matchers } from 'vitest';
import type * as vitestRuntimeMatchers from '../../src/vitest';
import type {} from '../../vitest.mjs';

describe('jest-extended/vitest declaration', () => {
  test('does not leak Jest ambient types', () => {
    // @ts-expect-error Cannot find namespace 'jest'
    void (null as unknown as jest.Matchers<void>);
  });

  test('omits Vitest-native matchers and overrides toResolve/toReject', () => {
    expectType<Matchers<void>>().type.not.toHaveProperty('fail');
    expectType<Matchers<void>>().type.not.toHaveProperty('toBeOneOf');
    expectType<Matchers<void>>().type.not.toHaveProperty('toSatisfy');
    expectType<Matchers<void>>().type.not.toHaveProperty('toHaveBeenCalledBefore');
    expectType<Matchers<void>>().type.not.toHaveProperty('toHaveBeenCalledAfter');

    expectType(expect(Promise.resolve(1)).toResolve()).type.toBe<Promise<void>>();
    expectType(expect(Promise.reject(1)).toReject()).type.toBe<Promise<void>>();
    expectType<Matchers<string>['toResolve']>().type.toBe<() => Promise<void>>();
    expectType<Matchers<string>['toReject']>().type.toBe<() => Promise<void>>();
  });

  test('supports augmented matchers, chains, generics, and rejects invalid args', () => {
    expectType(expect('hello').toStartWith('he')).type.toBe<void>();
    expectType(expect('hello').not.toStartWith('bye')).type.toBe<void>();
    expectType(expect(Promise.resolve('hello')).resolves.toStartWith('he')).type.toBe<Promise<void>>();
    expectType(expect(Promise.reject('hello')).rejects.not.toBeEmpty()).type.toBe<Promise<void>>();
    expectType(expect({ a: 1 }).toContainEntry<{ a: number }>(['a', 1])).type.toBe<void>();
    expectType(expect([1, 2]).toSatisfyAll<number>(n => n > 0)).type.toBe<void>();

    expectType(expect('hello').toStartWith).type.not.toBeCallableWith(123);
    expectType(expect([1]).toBeArrayOfSize).type.not.toBeCallableWith('one');

    // @ts-expect-error Property 'nonexistentMatcher' does not exist
    expect('hello').nonexistentMatcher();
  });

  test('matches every runtime matcher exported by src/vitest.ts', () => {
    expectType<keyof Matchers<void>>().type.toBe<keyof typeof vitestRuntimeMatchers>();
  });
});
