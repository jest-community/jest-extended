import { describe, expect as expectType, test } from 'tstyche';
import type {} from '../../types/index';

describe('global jest.Matchers', () => {
  test('supports sync matchers and returns void', () => {
    expectType(expect('{"a":1}').jsonMatching({ a: 1 })).type.toBe<void>();
    expectType(expect('value').pass('ok')).type.toBe<void>();
    expectType(expect('').toBeEmpty()).type.toBe<void>();
    expectType(expect(null).toBeNil()).type.toBe<void>();
    expectType(expect([]).toBeArray()).type.toBe<void>();
    expectType(expect([1, 2]).toBeArrayOfSize(2)).type.toBe<void>();
    expectType(expect(new Date()).toBeAfter(new Date(0))).type.toBe<void>();
    expectType(expect(new Date()).toBeBefore(new Date(0))).type.toBe<void>();
    expectType(expect(new Date()).toBeAfterOrEqualTo(new Date(0))).type.toBe<void>();
    expectType(expect(new Date()).toBeBeforeOrEqualTo(new Date(0))).type.toBe<void>();
    expectType(expect(new Date()).toBeBetween(new Date(0), new Date(1000))).type.toBe<void>();
    expectType(expect(1n).toBeBigInt()).type.toBe<void>();
    expectType(expect(true).toBeBoolean()).type.toBe<void>();
    expectType(expect(true).toBeTrue()).type.toBe<void>();
    expectType(expect(false).toBeFalse()).type.toBe<void>();
    expectType(expect(new Date()).toBeValidDate()).type.toBe<void>();
    expectType(expect('2020-01-01').toBeDateString()).type.toBe<void>();
    expectType(expect(() => {}).toBeFunction()).type.toBe<void>();
    expectType(expect(1).toBeNumber()).type.toBe<void>();
    expectType(expect(1).toBeFinite()).type.toBe<void>();
    expectType(expect(1).toBePositive()).type.toBe<void>();
    expectType(expect(-1).toBeNegative()).type.toBe<void>();
    expectType(expect(2).toBeEven()).type.toBe<void>();
    expectType(expect(3).toBeOdd()).type.toBe<void>();
    expectType(expect(2).toBeWithin(1, 3)).type.toBe<void>();
    expectType(expect(10n).toBeWithin(9n, 11n)).type.toBe<void>();
    expectType(expect(10n).toBeWithin(9, 11n)).type.toBe<void>();
    expectType(expect(10n).toBeWithin(9n, 11)).type.toBe<void>();
    expectType(expect(null).not.toBeInRange(0, 10)).type.toBe<void>();
    expectType(expect([1, 2]).toBeInRange(1, 3)).type.toBe<void>();
    expectType(expect([1n, 2n]).toBeInRange(1n, 3n)).type.toBe<void>();
    expectType(expect(1).toBeInteger()).type.toBe<void>();
    expectType(expect({}).toBeObject()).type.toBe<void>();
    expectType(expect({}).toBeEmptyObject()).type.toBe<void>();
    expectType(expect({}).toBeExtensible()).type.toBe<void>();
    expectType(expect(Object.freeze({})).toBeFrozen()).type.toBe<void>();
    expectType(expect(Object.seal({})).toBeSealed()).type.toBe<void>();
    expectType(expect('abc').toBeString()).type.toBe<void>();
    expectType(expect('abc').toEqualCaseInsensitive('ABC')).type.toBe<void>();
    expectType(expect('a b').toEqualIgnoringWhitespace('ab')).type.toBe<void>();
    expectType(expect('abc').toStartWith('a')).type.toBe<void>();
    expectType(expect('abc').toEndWith('c')).type.toBe<void>();
    expectType(expect('abab').toIncludeRepeated('ab', 2)).type.toBe<void>();
    expectType(expect('abc').toIncludeMultiple(['a', 'c'])).type.toBe<void>();
    expectType(expect('abc').toIncludeMultiple(['a', 'c'] as const)).type.toBe<void>();
    expectType(expect(() => {}).toThrowWithMessage(Error, 'boom')).type.toBe<void>();
    expectType(expect(() => {}).toThrowWithMessage(TypeError, /boom/)).type.toBe<void>();
    expectType(expect(Symbol()).toBeSymbol()).type.toBe<void>();
    expectType(expect(() => {}).toChangeBy(() => 1)).type.toBe<void>();
    expectType(expect(() => {}).toChangeBy(() => 1, 2)).type.toBe<void>();
    expectType(expect(() => {}).toChangeBy(() => 1n)).type.toBe<void>();
    expectType(expect(() => {}).toChangeBy(() => 1n, 2n)).type.toBe<void>();
  });

  test('supports mock matchers', () => {
    const first = jest.fn();
    const second = jest.fn();

    expectType(expect(first).toHaveBeenCalledBefore(second)).type.toBe<void>();
    expectType(expect(first).toHaveBeenCalledBefore(second, false)).type.toBe<void>();
    expectType(expect(second).toHaveBeenCalledAfter(first)).type.toBe<void>();
    expectType(expect(second).toHaveBeenCalledAfter(first, true)).type.toBe<void>();
    expectType(expect(first).toHaveBeenCalledOnce()).type.toBe<void>();
    expectType(expect(first).toHaveBeenCalledExactlyOnceWith('a', 1, { ok: true })).type.toBe<void>();
    expectType(expect(first).toHaveBeenCalledTimesWith(2, 'a', 1)).type.toBe<void>();
    expectType(expect(first).toHaveThrown()).type.toBe<void>();
    expectType(expect(first).toHaveThrown(new Error('boom'))).type.toBe<void>();
  });

  test('declares fail() with never return type', () => {
    expectType(expect(true).fail).type.toBe<(message: string) => never>();
    expectType(expect(true).fail).type.not.toBeCallableWith();
    expectType(expect(true).fail).type.not.toBeCallableWith(123);
  });

  test('supports async matchers and .not, .resolves, .rejects chains', () => {
    expectType(expect(Promise.resolve(1)).toResolve()).type.toBe<Promise<void>>();
    expectType(expect(Promise.reject(1)).toReject()).type.toBe<Promise<void>>();
    expectType(expect('abc').not.toStartWith('z')).type.toBe<void>();
    expectType(expect(Promise.resolve('abc')).resolves.toStartWith('a')).type.toBe<Promise<void>>();
    expectType(expect(Promise.resolve('abc')).resolves.not.toStartWith('z')).type.toBe<Promise<void>>();
    expectType(expect(Promise.reject('abc')).rejects.toStartWith('a')).type.toBe<Promise<void>>();
    expectType(expect(Promise.reject('abc')).rejects.not.toStartWith('z')).type.toBe<Promise<void>>();
  });

  test('rejects invalid matcher arguments and unknown matchers', () => {
    expectType(expect('abc').toStartWith).type.not.toBeCallableWith(123);
    expectType(expect('abc').toStartWith).type.not.toBeCallableWith();
    expectType(expect([1]).toBeArrayOfSize).type.not.toBeCallableWith('1');
    expectType(expect(new Date()).toBeAfter).type.not.toBeCallableWith('2020-01-01');
    expectType(expect(new Date()).toBeBetween).type.not.toBeCallableWith(new Date());
    expectType(expect(1).toBeWithin).type.not.toBeCallableWith('1', 3);
    expectType(expect([1]).toBeInRange).type.not.toBeCallableWith('1', 3);
    expectType(expect('abc').toIncludeRepeated).type.not.toBeCallableWith('a', '2');
    expectType(expect('abc').toIncludeMultiple).type.not.toBeCallableWith([1, 2]);
    expectType(expect('abc').toContainOneOf(['a', 'c'] as const)).type.toBe<void>();
    expectType(expect('abc').toContainOneOf).type.not.toBeCallableWith([1, 2]);
    expectType(expect(() => {}).toThrowWithMessage).type.not.toBeCallableWith(Error, 123);
    expectType(expect(jest.fn()).toHaveBeenCalledBefore).type.not.toBeCallableWith(() => {});
    expectType(expect(jest.fn()).toHaveBeenCalledAfter).type.not.toBeCallableWith('not-a-mock');
    expectType(expect(jest.fn()).toHaveBeenCalledTimesWith).type.not.toBeCallableWith('2', 'a');
    expectType(expect('abc').toBeString).type.not.toBeCallableWith('extra');

    // @ts-expect-error Property 'toBeStrng' does not exist
    expect('abc').toBeStrng();
    // @ts-expect-error Property 'toBeStrng' does not exist
    expect('abc').not.toBeStrng();
  });
});

describe('asymmetric matchers', () => {
  test('supports positive and negated asymmetric matchers', () => {
    expect({ a: 'hello' }).toEqual({ a: expect.toStartWith('he') });
    expect({ a: 'hello' }).toEqual({ a: expect.not.toStartWith('bye') });
    expect({ a: '{"ok":true}' }).toEqual({ a: expect.jsonMatching({ ok: true }) });
    expect({ a: 'bad' }).toEqual({ a: expect.not.jsonMatching({ ok: true }) });
    expect({ a: [1, 2] }).toEqual({ a: expect.toIncludeSameMembers([2, 1]) });
    expect({ a: [1, 2] }).toEqual({ a: expect.not.toBeArrayOfSize(3) });
    expect({ a: 2 }).toEqual({ a: expect.toBeWithin(1, 5) });
    expect({ a: 2 }).toEqual({ a: expect.not.toBeOdd() });
  });

  test('rejects invalid asymmetric matchers and wrong argument types', () => {
    expectType(expect.toStartWith).type.not.toBeCallableWith(123);
    expectType(expect.not.toStartWith).type.not.toBeCallableWith(123);
    expectType(expect.toBeArrayOfSize).type.not.toBeCallableWith('3');
    expectType(expect.not.toBeArrayOfSize).type.not.toBeCallableWith('3');

    // @ts-expect-error Property 'anything' does not exist
    expect.not.anything();
    // @ts-expect-error Property 'toBeStrng' does not exist
    expect.not.toBeStrng();
  });
});
