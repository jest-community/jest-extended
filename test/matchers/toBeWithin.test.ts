import * as matcher from 'src/matchers/toBeWithin';

expect.extend(matcher);

describe('.toBeWithin', () => {
  test('passes when given number is within the given bounds of start (inclusive) and end (exclusive)', () => {
    expect(1).toBeWithin(1, 3);
  });

  test('passes when given bigint number is within the given bounds of start (inclusive) and end (exclusive)', () => {
    expect(BigInt(1)).toBeWithin(1, 3);
  });

  test('includes the lower bigint bound and excludes the upper bound', () => {
    expect(9n).toBeWithin(9n, 11n);
    expect(11n).not.toBeWithin(9n, 11n);
  });

  test('fails when given number is not within the given bounds of start (inclusive) and end (exclusive)', () => {
    expect(() => expect(3).toBeWithin(1, 3)).toThrowErrorMatchingSnapshot();
  });
});

describe('.not.toBeWithin', () => {
  test('passes when given number is not within the given bounds of start (inclusive) and end (exclusive)', () => {
    expect(3).not.toBeWithin(1, 3);
  });

  test('fails when given number is within the given bounds of start (inclusive) and end (exclusive)', () => {
    expect(() => expect(1).not.toBeWithin(1, 3)).toThrowErrorMatchingSnapshot();
  });
});
