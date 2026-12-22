import { describe, expect as expectType, test } from 'tstyche';
import type {} from '../../types/index';

interface User {
  id: number;
  name: string;
}

describe('generic matchers', () => {
  test('toBeOneOf supports inferred, explicit, and readonly arrays', () => {
    expectType(expect(1).toBeOneOf([1, 2, 3])).type.toBe<void>();
    expectType(expect(1).toBeOneOf<number>([1, 2, 3])).type.toBe<void>();
    expectType(expect('a').toBeOneOf(['a', 'b'] as const)).type.toBe<void>();

    // @ts-expect-error Type 'string' is not assignable to type 'number'
    expect(1).toBeOneOf<number>(['a']);
    expectType(expect(1).toBeOneOf).type.not.toBeCallableWith('not-an-array');
  });

  test('toSatisfy, toSatisfyAll, and toSatisfyAny support predicates and asymmetric matchers', () => {
    expectType(expect(2).toSatisfy((n: number) => n > 0)).type.toBe<void>();
    expectType(expect(2).toSatisfy<number>(n => n > 0)).type.toBe<void>();
    expectType(expect(2).toSatisfy(expect.any(Number))).type.toBe<void>();
    expectType(expect([1, 2]).toSatisfyAll<number>(n => n > 0)).type.toBe<void>();
    expectType(expect([1, 2]).toSatisfyAll(expect.toBePositive())).type.toBe<void>();
    expectType(expect([1, 2]).toSatisfyAny<number>(n => n === 2)).type.toBe<void>();
    expectType(expect([1, 2]).toSatisfyAny(expect.any(Number))).type.toBe<void>();
    expectType(expect(() => {}).toThrowSatisfying<Error>(err => err.message === 'boom')).type.toBe<void>();
    expectType(expect(() => {}).toThrowSatisfying(expect.any(Error))).type.toBe<void>();

    // @ts-expect-error Type 'number' is not assignable to type 'string'
    expect(2).toSatisfy<number>((s: string) => s.length > 0);
    // @ts-expect-error Type 'number' is not assignable to type 'boolean'
    expect([1, 2]).toSatisfyAll<number>(n => n + 1);
    // @ts-expect-error Type 'Error' is not assignable to type 'string'
    expect(() => {}).toThrowSatisfying<Error>((s: string) => s.length > 0);
    expectType(expect([1, 2]).toSatisfyAny).type.not.toBeCallableWith(123);
    expectType(expect(() => {}).toThrowSatisfying).type.not.toBeCallableWith(123);
  });

  test('array membership matchers support inferred and explicit generics', () => {
    expectType(expect([1, 2]).toIncludeSameMembers([2, 1])).type.toBe<void>();
    expectType(expect([1, 2]).toIncludeSameMembers<number>([2, 1] as const)).type.toBe<void>();
    expectType(expect([1, 2]).toIncludeSameMembers(new Set([2, 1]))).type.toBe<void>();
    expectType(expect([1, 2]).toIncludeAllMembers<number>([1])).type.toBe<void>();
    expectType(expect([1, 2]).toIncludeAllMembers(new Set([1]))).type.toBe<void>();
    expectType(expect([1, 2]).toIncludeAnyMembers<number>([1, 3])).type.toBe<void>();
    expectType(expect([1, 2]).toIncludeAnyMembers(new Set([1, 3]))).type.toBe<void>();
    expectType(expect([{ id: 1, name: 'a' }]).toIncludeAllPartialMembers<Partial<User>>([{ id: 1 }])).type.toBe<void>();
    expectType(
      expect([{ id: 1, name: 'a' }]).toIncludeSamePartialMembers<Partial<User>>([{ id: 1 }]),
    ).type.toBe<void>();
    expectType(expect([{ id: 1, name: 'a' }]).toPartiallyContain<Partial<User>>({ id: 1 })).type.toBe<void>();

    // @ts-expect-error Type 'string' is not assignable to type 'number'
    expect([1, 2]).toIncludeSameMembers<number>(['a']);
    // @ts-expect-error Type 'string' is not assignable to type 'number'
    expect([{ id: 1 }]).toIncludeSamePartialMembers<Partial<User>>([{ id: 'wrong' }]);
    // @ts-expect-error Type 'string' is not assignable to type 'number'
    expect([{ id: 1 }]).toPartiallyContain<Partial<User>>({ id: 'wrong' });
    expectType(expect([1, 2]).toIncludeSameMembers).type.not.toBeCallableWith(123);
    expectType(expect([1, 2]).toIncludeSameMembers).type.not.toBeCallableWith('abc');
    expectType(expect([1, 2]).toIncludeAllMembers).type.not.toBeCallableWith('abc');
  });

  test('object key, value, and entry matchers support generics and reject invalid entries', () => {
    expectType(expect({ id: 1, name: 'a' }).toContainKey<User>('id')).type.toBe<void>();
    expectType(expect({ id: 1, name: 'a' }).toContainKeys<User>(['id', 'name'])).type.toBe<void>();
    expectType(expect({ id: 1, name: 'a' }).toContainAllKeys<User>(['id', 'name'])).type.toBe<void>();
    expectType(expect({ id: 1, name: 'a' }).toContainAnyKeys<User>(['id'])).type.toBe<void>();

    expectType(expect({ id: 1 }).toContainValue<number>(1)).type.toBe<void>();
    expectType(expect({ id: 1 }).toContainValues<number>([1])).type.toBe<void>();
    expectType(expect({ id: 1 }).toContainAllValues<number>([1])).type.toBe<void>();
    expectType(expect({ id: 1 }).toContainAnyValues<number>([1, 2])).type.toBe<void>();

    expectType(expect({ id: 1, name: 'a' }).toContainEntry<User>(['id', 1])).type.toBe<void>();
    expectType(
      expect({ id: 1, name: 'a' }).toContainEntries<User>([
        ['id', 1],
        ['name', 'a'],
      ]),
    ).type.toBe<void>();
    expectType(
      expect({ id: 1, name: 'a' }).toContainAllEntries<User>([
        ['id', 1],
        ['name', 'a'],
      ]),
    ).type.toBe<void>();
    expectType(expect({ id: 1, name: 'a' }).toContainAnyEntries<User>([['id', 1]])).type.toBe<void>();

    // @ts-expect-error Type '"unknown"' is not assignable to type 'keyof User'
    expect({ id: 1, name: 'a' }).toContainEntry<User>(['unknown', 1]);
    // @ts-expect-error Type 'boolean' is not assignable to type 'string | number'
    expect({ id: 1, name: 'a' }).toContainEntry<User>(['id', true]);
    // @ts-expect-error Argument of type 'string' is not assignable to parameter of type 'number'
    expect({ id: 1 }).toContainValue<number>('1');
    // @ts-expect-error Type 'string' is not assignable to type 'number'
    expect({ id: 1 }).toContainValues<number>(['1']);
  });

  test('toChange and toChangeTo enforce checker and target types', () => {
    let count = 0;
    expectType(
      expect(() => {
        count += 1;
      }).toChange(() => count),
    ).type.toBe<void>();
    expectType(
      expect(() => {
        count += 1;
      }).toChange<number>(() => count),
    ).type.toBe<void>();
    expectType(
      expect(() => {
        count = 5;
      }).toChangeTo(() => count, 5),
    ).type.toBe<void>();
    expectType(
      expect(() => {
        count = 5;
      }).toChangeTo<number>(() => count, 5),
    ).type.toBe<void>();

    // @ts-expect-error Argument of type 'string' is not assignable to parameter of type 'number'
    expect(() => {}).toChangeTo(() => count, 'five');
    // @ts-expect-error Argument of type 'string' is not assignable to parameter of type 'number'
    expect(() => {}).toChangeTo<number>(() => count, 'five');
    // @ts-expect-error Argument of type 'number' is not assignable to parameter of type '() => unknown'
    expect(() => {}).toChange(123);
  });
});
