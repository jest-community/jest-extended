import * as matcher from 'src/matchers/toSatisfyAll';
import { toBeInteger } from 'src/matchers/toBeInteger';
import { toBeObject } from 'src/matchers/toBeObject';

expect.extend({ ...matcher, toBeInteger, toBeObject });

const isEven = (el: number) => el % 2 === 0;
const isOdd = (el: number) => el % 2 === 1;

class User {
  constructor(public name: string) {}
}

describe('.toSatisfyAll', () => {
  test('passes when all values satisfy predicate', () => {
    expect([1, 3, 5, 7]).toSatisfyAll(isOdd);
    expect([2, 4, 6, 8]).toSatisfyAll(isEven);
    expect([11]).toSatisfyAll(isOdd);
    expect([10]).toSatisfyAll(isEven);
    expect([1, 2, 3]).toSatisfyAll(x => x > 0);
  });

  test('passes when all values match an asymmetric matcher', () => {
    expect([1, 2, 3]).toSatisfyAll(expect.any(Number));
    expect([new User('Ada'), new User('Grace')]).toSatisfyAll(expect.any(User));
    expect([{}, { a: 1 }]).toSatisfyAll(expect.toBeObject());
    expect([1, 2, 3]).toSatisfyAll(expect.toBeInteger());
    expect([{ id: 'a' }, { id: 'b', extra: true }]).toSatisfyAll(expect.objectContaining({ id: expect.any(String) }));
  });

  test('fails when any value does not satisfy the predicate', () => {
    expect(() => expect([1, 3, 4, 5]).toSatisfyAll(isOdd)).toThrowErrorMatchingSnapshot();
  });

  test('fails when multiple values do not satisfy the predicate', () => {
    expect(() => expect([1, 2, 3, 4, 5]).toSatisfyAll(isOdd)).toThrowErrorMatchingSnapshot();
  });

  test('fails when any value does not match an asymmetric matcher', () => {
    expect(() => expect([1, '2', 3]).toSatisfyAll(expect.any(Number))).toThrow(
      /Expected array to satisfy predicate for all values:[\s\S]*Any<Number>[\s\S]*Failed on:[\s\S]*"2"/,
    );
    expect([[], {}]).not.toSatisfyAll(expect.toBeObject());
  });

  test('fails when given a non-array', () => {
    expect(123).not.toSatisfyAll(isEven);
    expect(null).not.toSatisfyAll(expect.any(Number));
    expect(() => expect(123).toSatisfyAll(isEven)).toThrowErrorMatchingSnapshot();
  });

  test('fails when expected is neither a function nor an asymmetric matcher', () => {
    // @ts-expect-error testing invalid input
    expect(() => expect([1]).toSatisfyAll('not a function')).toThrow(
      'Expected predicate to be a function or asymmetric matcher but instead "not a function" was found',
    );
  });
});

describe('.not.toSatisfyAll', () => {
  test('passes when any value does not satisfy the predicate', () => {
    expect([1, 3, 4, 5]).not.toSatisfyAll(isOdd);
    expect([8, 6, 3, 1, 2]).not.toSatisfyAll(isEven);
  });

  test('fails when all values satisfy predicate', () => {
    expect(() => expect([1, 3, 5, 7]).not.toSatisfyAll(isOdd)).toThrowErrorMatchingSnapshot();
  });
});
