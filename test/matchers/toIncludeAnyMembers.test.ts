import * as matcher from 'src/matchers/toIncludeAnyMembers';

expect.extend(matcher);

describe('.toIncludeAnyMembers', () => {
  const shallow = { hello: 'world' };
  const deep = { message: shallow };

  test('passes when given array is a subset', () => {
    expect([2, 3]).toIncludeAnyMembers([1, 2, 3]);
  });

  test('passes when given array contains some of the members', () => {
    expect([1, 2, 3]).toIncludeAnyMembers([2, 3, 4]);
  });

  test('passes when given array contains object value', () => {
    expect([shallow]).toIncludeAnyMembers([shallow, deep]);
  });

  test('passes for non-string iterables', () => {
    expect(new Set([2, 3])).toIncludeAnyMembers([1, 2, 3]);
    expect(new Set([1, 2, 3])).toIncludeAnyMembers(new Set([3, 4]));
    expect(
      new Map([
        ['a', 1],
        ['b', 2],
      ]),
    ).toIncludeAnyMembers([
      ['b', 2],
      ['c', 3],
    ]);
    expect(
      new Map([
        ['a', 1],
        ['b', 2],
      ]),
    ).toIncludeAnyMembers(new Map([['a', 1]]));
    function* gen() {
      yield 2;
      yield 3;
    }
    expect(gen()).toIncludeAnyMembers([1, 2]);
  });

  test('fails when given array does not contain any members ', () => {
    expect(() => expect([4, 5, 6]).toIncludeAnyMembers([1, 2, 3])).toThrowErrorMatchingSnapshot();
  });

  test('fails when given object is not an array', () => {
    expect(() => expect(7).toIncludeAnyMembers([1, 2, 3])).toThrowErrorMatchingSnapshot();
  });

  test('fails when expected object does not contain array value', () => {
    // @ts-expect-error this is intentional for the test
    expect(() => expect([1, 2, 3]).toIncludeAnyMembers('world')).toThrowErrorMatchingSnapshot();
  });

  test('handles -0, +0, and NaN consistently with Jest equality', () => {
    expect([-0]).toIncludeAnyMembers([-0]);
    expect([0]).toIncludeAnyMembers([0]);
    expect([-0]).not.toIncludeAnyMembers([0]);
    expect([0]).not.toIncludeAnyMembers([-0]);
    expect([NaN]).toIncludeAnyMembers([NaN]);
  });

  test('falls back for mixed primitives, objects, and asymmetric matchers', () => {
    expect([1, { a: 2 }]).toIncludeAnyMembers([{ a: 2 }, 3]);
    expect([1, 2]).toIncludeAnyMembers([expect.any(Number)]);
    expect([1, 2]).not.toIncludeAnyMembers([expect.any(String)]);
  });

  test('does not match strings as iterables', () => {
    expect('world').not.toIncludeAnyMembers(['w']);
    // @ts-expect-error this is intentional for the test
    expect(['w']).not.toIncludeAnyMembers('world');
  });
});

describe('.not.toIncludeAnyMembers', () => {
  const shallow = { hello: 'world' };

  test('passes when given array does not contain primitive value', () => {
    expect(['hola', 'mundo']).not.toIncludeAnyMembers(['hello', 'world']);
  });

  test('passes when given array does not contain object value', () => {
    expect([{ hello: 'world' }]).not.toIncludeAnyMembers([{ world: 'hello' }]);
  });

  test('passes when given object is not array', () => {
    expect(7).not.toIncludeAnyMembers([7]);
  });

  test('fails when given object contains primitive value', () => {
    expect(() => expect([7]).not.toIncludeAnyMembers([7, 8])).toThrowErrorMatchingSnapshot();
  });

  test('fails when given array contains object value', () => {
    expect(() => expect([{ foo: 'bar' }]).not.toIncludeAnyMembers([{ foo: 'bar' }])).toThrowErrorMatchingSnapshot();
  });

  test('fails when given array contains array value', () => {
    expect(() => expect([[shallow]]).not.toIncludeAnyMembers([[shallow], 7])).toThrowErrorMatchingSnapshot();
  });
});

// Note - custom equality tester must be at the end of the file because once we add it, it cannot be removed
(expect.addEqualityTesters ? describe : describe.skip)('toIncludeAnyMembers with custom equality tester', () => {
  let mockEqualityTester: jest.Mock;
  beforeAll(() => {
    mockEqualityTester = jest.fn();
    expect.addEqualityTesters([mockEqualityTester]);
  });
  afterEach(() => {
    mockEqualityTester.mockReset();
  });
  test('passes when custom equality matches one of the values', () => {
    mockEqualityTester.mockImplementation((a, b) => (a === 1 && b === 4 ? true : undefined));
    expect([1]).toIncludeAnyMembers([4]);
  });
  test('fails when custom equality does not match any of the values', () => {
    mockEqualityTester.mockReturnValue(false);
    expect(() => expect([1]).toIncludeAnyMembers([1])).toThrowErrorMatchingSnapshot();
  });
});
