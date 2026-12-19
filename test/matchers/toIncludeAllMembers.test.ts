import * as matcher from 'src/matchers/toIncludeAllMembers';

expect.extend(matcher);

describe('.toIncludeAllMembers', () => {
  const array1 = [1, 2, 3];
  const array2 = [1, 2, 2];

  test('passes when array values matches the members of the set', () => {
    expect(array1).toIncludeAllMembers([2, 1, 3]);
    expect(array2).toIncludeAllMembers([2, 1]);
    expect([{ foo: 'bar' }, { baz: 'qux' }]).toIncludeAllMembers([{ foo: 'bar' }]);
  });

  test('passes when non-string iterables match the members of the set', () => {
    expect(new Set(array1)).toIncludeAllMembers([2, 1, 3]);
    expect(new Set(array1)).toIncludeAllMembers(new Set([2, 1]));
    expect(array1).toIncludeAllMembers(new Set([2, 1]));
    expect(
      new Map([
        ['a', 1],
        ['b', 2],
      ]),
    ).toIncludeAllMembers([['a', 1]]);
    expect(
      new Map([
        ['a', 1],
        ['b', 2],
      ]),
    ).toIncludeAllMembers(new Map([['b', 2]]));
    function* gen() {
      yield 1;
      yield 2;
      yield 3;
    }
    expect(gen()).toIncludeAllMembers([2, 1]);
  });

  test('fails when array values do not contain any of the members of the set', () => {
    expect(() => expect([4, 5, 6]).toIncludeAllMembers([1, 2, 3])).toThrowErrorMatchingSnapshot();
  });

  test('fails when given object is not an array', () => {
    expect(() => expect(2).toIncludeAllMembers([1, 2, 3])).toThrowErrorMatchingSnapshot();
  });

  test('fails when expected object is not an array', () => {
    // @ts-expect-error this is intentional for the test
    expect(() => expect(array1).toIncludeAllMembers(2)).toThrowErrorMatchingSnapshot();
  });

  test('handles -0, +0, and NaN consistently with Jest equality', () => {
    expect([-0, NaN]).toIncludeAllMembers([-0, NaN]);
    expect([-0]).not.toIncludeAllMembers([0]);
    expect([0]).not.toIncludeAllMembers([-0]);
  });

  test('falls back for mixed primitives, objects, and asymmetric matchers', () => {
    expect([1, { a: 2 }]).toIncludeAllMembers([1, { a: 2 }]);
    expect([1, 'two']).toIncludeAllMembers([expect.any(Number), 'two']);
    expect([1, 'two']).not.toIncludeAllMembers([expect.any(Boolean)]);
  });

  test('fails for strings', () => {
    expect('abc').not.toIncludeAllMembers(['a', 'b']);
    // @ts-expect-error this is intentional for the test
    expect(['a', 'b']).not.toIncludeAllMembers('ab');
  });
});

describe('.not.toIncludeAllMembers', () => {
  const array1 = [1, 2, 3];

  test('passes when array values does not contain any members of the set', () => {
    expect(array1).not.toIncludeAllMembers([4, 5, 6]);
    expect([{ foo: 'bar' }, { baz: 'qux' }]).not.toIncludeAllMembers([{ hello: 'world' }]);
  });

  test('passes when given object is not an array', () => {
    expect(4).not.toIncludeAllMembers([4, 5, 6]);
  });

  test('fails when array values matches the members of the set', () => {
    expect(() => expect(array1).not.toIncludeAllMembers([2, 1, 3])).toThrowErrorMatchingSnapshot();
  });
});

// Note - custom equality tester must be at the end of the file because once we add it, it cannot be removed
(expect.addEqualityTesters ? describe : describe.skip)('toIncludeAllMembers with custom equality tester', () => {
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
    expect([1]).toIncludeAllMembers([4]);
  });
  test('fails when custom equality does not match any of the values', () => {
    mockEqualityTester.mockReturnValue(false);
    expect(() => expect([1]).toIncludeAllMembers([1])).toThrowErrorMatchingSnapshot();
  });
});
