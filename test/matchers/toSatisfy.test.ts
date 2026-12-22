import * as matcher from 'src/matchers/toSatisfy';
import { toBeInteger } from 'src/matchers/toBeInteger';

expect.extend({ ...matcher, toBeInteger });

describe('.toSatisfy', () => {
  const is2 = (n: number) => n === 2;

  test('passes when given a function that returns true', () => {
    expect(2).toSatisfy(is2);
  });

  test('passes when given a matching asymmetric matcher', () => {
    expect(2).toSatisfy(expect.any(Number));
    expect(2).toSatisfy(expect.toBeInteger());
  });

  test('fails when given function that returns false', () => {
    expect(() => expect(3).toSatisfy(is2)).toThrowErrorMatchingSnapshot();
  });

  test('fails when given a non-matching asymmetric matcher', () => {
    expect(() => expect('3').toSatisfy(expect.any(Number))).toThrow(
      /Expected value to satisfy:[\s\S]*Any<Number>[\s\S]*Received:[\s\S]*"3"/,
    );
  });

  test('fails when expected is neither a function nor an asymmetric matcher', () => {
    // @ts-expect-error testing invalid input
    expect(() => expect(1).toSatisfy('not a function')).toThrow(
      'Expected predicate to be a function or asymmetric matcher but instead "not a function" was found',
    );
    // @ts-expect-error testing invalid input
    expect(() => expect(1).toSatisfy(null)).toThrow(
      'Expected predicate to be a function or asymmetric matcher but instead "null" was found',
    );
    // @ts-expect-error testing invalid input
    expect(() => expect(1).toSatisfy({})).toThrow(
      'Expected predicate to be a function or asymmetric matcher but instead "[object Object]" was found',
    );
  });
});

describe('.not.toSatisfy', () => {
  const isTrue = (a: boolean) => a;

  test('passes when given a function that returns false', () => {
    expect(false).not.toSatisfy(isTrue);
  });

  test('passes when given a non-matching asymmetric matcher', () => {
    expect('hello').not.toSatisfy(expect.any(Number));
  });

  test('fails when given a function that returns true', () => {
    expect(() => expect(true).not.toSatisfy(isTrue)).toThrowErrorMatchingSnapshot();
  });
});
