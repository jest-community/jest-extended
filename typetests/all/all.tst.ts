import '../../all';
import { describe, expect as expectType, test } from 'tstyche';

describe('jest-extended/all declaration', () => {
  test('augments global jest.Matchers and asymmetric matchers', () => {
    expectType(expect('hello').toStartWith('he')).type.toBe<void>();
    expectType(expect('hello').not.toEndWith('no')).type.toBe<void>();
    expectType(expect(Promise.resolve('hello')).resolves.toStartWith('he')).type.toBe<Promise<void>>();
    expectType(expect(Promise.reject('hello')).rejects.not.toBeEmpty()).type.toBe<Promise<void>>();
    expectType(expect(Promise.resolve(1)).toResolve()).type.toBe<Promise<void>>();
    expectType(expect(Promise.reject(1)).toReject()).type.toBe<Promise<void>>();
    expectType(expect(true).fail).type.toBe<(message: string) => never>();

    expect({ key: 'hello' }).toEqual({ key: expect.toStartWith('he') });
    expect({ key: 'hello' }).toEqual({ key: expect.not.toStartWith('bye') });
  });

  test('rejects invalid usage', () => {
    expectType(expect('hello').toStartWith).type.not.toBeCallableWith(123);

    // @ts-expect-error Property 'anything' does not exist
    expect.not.anything();
    // @ts-expect-error Property 'nonexistentMatcher' does not exist
    expect('hello').nonexistentMatcher();
  });
});
