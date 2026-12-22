import * as matcher from 'src/matchers/toIncludeSameMembers';

expect.extend(matcher);

describe('.toIncludeSameMembers', () => {
  test('passes when arrays are empty', () => {
    expect([]).toIncludeSameMembers([]);
  });

  test('passes when arrays match', () => {
    expect([1, 2, 3]).toIncludeSameMembers([1, 2, 3]);
    expect([{ foo: 'bar' }, { baz: 'qux' }]).toIncludeSameMembers([{ foo: 'bar' }, { baz: 'qux' }]);
  });

  test('passes when arrays match in a different order', () => {
    expect([1, 2, 3]).toIncludeSameMembers([3, 1, 2]);
    expect([{ foo: 'bar' }, { baz: 'qux' }]).toIncludeSameMembers([{ baz: 'qux' }, { foo: 'bar' }]);
  });

  test('passes for non-string iterables', () => {
    expect(new Set()).toIncludeSameMembers([]);
    expect(new Set([1, 2, 3])).toIncludeSameMembers([3, 1, 2]);
    expect([1, 2, 3]).toIncludeSameMembers(new Set([3, 1, 2]));
    expect(new Set([1, 2, 3])).toIncludeSameMembers(new Set([3, 1, 2]));
    expect(
      new Map([
        ['a', 1],
        ['b', 2],
      ]),
    ).toIncludeSameMembers([
      ['b', 2],
      ['a', 1],
    ]);
    expect(
      new Map([
        ['a', 1],
        ['b', 2],
      ]),
    ).toIncludeSameMembers(
      new Map([
        ['b', 2],
        ['a', 1],
      ]),
    );
    function* gen() {
      yield 1;
      yield 2;
      yield 3;
    }
    expect(gen()).toIncludeSameMembers([3, 1, 2]);
  });

  test('passes when a looser expected member comes before a stricter one', () => {
    expect([1, 'a']).toIncludeSameMembers([expect.anything(), 1]);
    expect([{ a: 1, b: 2 }, { a: 1 }]).toIncludeSameMembers([expect.objectContaining({ a: 1 }), { a: 1, b: 2 }]);
    expect([{ a: 1, b: 2 }, { b: 2, c: 3 }, { a: 1 }]).toIncludeSameMembers([
      expect.objectContaining({ a: 1 }),
      expect.objectContaining({ b: 2 }),
      { b: 2, c: 3 },
    ]);
  });

  test('fails when re-pairing cannot satisfy all expected members', () => {
    expect([1, 'a']).not.toIncludeSameMembers([expect.any(Number), 1]);
    expect(() => expect([1, 'a', 'b']).toIncludeSameMembers([expect.anything(), 1, 'c'])).toThrow(
      /- Missing[\s\S]*\+ Extra[\s\S]*-\s+"c"[\s\S]*\+\s+"b"/,
    );
  });

  test('fails when the arrays are not equal in length', () => {
    expect(() => expect([1, 2]).toIncludeSameMembers([1])).toThrowErrorMatchingSnapshot();
  });

  test('fails when actual is missing expected members', () => {
    expect(() => expect([2, 3, 1]).toIncludeSameMembers([1, 2, 3, 4])).toThrowErrorMatchingSnapshot();
  });

  test('fails when arrays have both missing and extra members', () => {
    expect(() => expect([3, 1, 8, 5, 6]).toIncludeSameMembers([1, 2, 3])).toThrowErrorMatchingSnapshot();
  });

  test('fails with a diff for mismatched object members in large arrays', () => {
    const expected = Array.from({ length: 100 }, (_, i) => ({ i, value: 'expected' }));
    const actual = [...expected];
    actual[50] = { i: 51, value: 'expected' };
    actual[51] = { i: 50, value: 'unexpected' };

    expect(() => expect(actual).toIncludeSameMembers(expected)).toThrowErrorMatchingSnapshot();
  });

  test('fails when duplicate counts differ', () => {
    expect(() => expect([1, 1, 2]).toIncludeSameMembers([1, 2, 2])).toThrowErrorMatchingSnapshot();
  });

  test('fails when actual is not an iterable', () => {
    expect(() => expect(4).toIncludeSameMembers([1])).toThrowErrorMatchingSnapshot();
  });

  test('fails when expected is not an iterable', () => {
    // @ts-expect-error this is intentional for the test
    expect(() => expect([1, 2]).toIncludeSameMembers(4)).toThrowErrorMatchingSnapshot();
  });

  test('handles -0, +0, NaN, and duplicate primitives consistently with Jest equality', () => {
    expect([-0, 0, NaN, 1, 1]).toIncludeSameMembers([1, NaN, 0, 1, -0]);
    expect([-0]).not.toIncludeSameMembers([0]);
    expect([0]).not.toIncludeSameMembers([-0]);
    expect([NaN, NaN]).not.toIncludeSameMembers([NaN, 1]);
  });

  test('falls back for mixed primitives, objects, and asymmetric matchers', () => {
    expect([1, { a: 2 }]).toIncludeSameMembers([{ a: 2 }, 1]);
    expect([1, 'two']).toIncludeSameMembers([expect.any(String), expect.any(Number)]);
    expect([{ a: 1 }, { b: 2 }]).not.toIncludeSameMembers([{ a: 1 }, { b: 3 }]);
  });

  test('does not match strings as iterables', () => {
    expect('abc').not.toIncludeSameMembers(['a', 'b', 'c']);
    // @ts-expect-error this is intentional for the test
    expect(['a', 'b', 'c']).not.toIncludeSameMembers('abc');
  });
});

describe('.not.toIncludeSameMembers', () => {
  test('fails when array contents match', () => {
    expect(() => expect([1]).not.toIncludeSameMembers([1])).toThrowErrorMatchingSnapshot();
  });

  test('passes when the arrays are different in length', () => {
    expect([1, 2, 3]).not.toIncludeSameMembers([1, 2]);
    expect([{ foo: 'bar' }, { baz: 'qux' }]).not.toIncludeSameMembers([{ hello: 'world' }]);
  });

  test('passes when given object is not an array', () => {
    expect(4).not.toIncludeSameMembers([4, 5, 6]);
  });

  test('passes when arrays do not match', () => {
    expect([]).not.toIncludeSameMembers([1]);
    expect([1]).not.toIncludeSameMembers([1, 1]);
    expect([1, 2]).not.toIncludeSameMembers([1, 2, 2]);
    expect([1, 2, 3]).not.toIncludeSameMembers([2, 3, 4]);
  });

  test('fails when members only match after re-pairing a looser expected member', () => {
    expect(() => expect([1, 'a']).not.toIncludeSameMembers([expect.anything(), 1])).toThrowErrorMatchingSnapshot();
  });

  test('passes when no elements match', () => {
    expect([1, 2]).not.toIncludeSameMembers([3, 4]);
  });

  test('passes when only one element matches', () => {
    expect([1, 2, 3]).not.toIncludeSameMembers([3, 4, 5]);
  });
});

// Note - custom equality tester must be at the end of the file because once we add it, it cannot be removed
(expect.addEqualityTesters ? describe : describe.skip)('toIncludeSameMembers with custom equality tester', () => {
  let mockEqualityTester: jest.Mock;
  beforeAll(() => {
    mockEqualityTester = jest.fn();
    expect.addEqualityTesters([mockEqualityTester]);
  });
  afterEach(() => {
    mockEqualityTester.mockReset();
  });
  test('passes when custom equality matches one of the values', () => {
    mockEqualityTester.mockImplementation((a, b) => (a === 4 && b === 1 ? true : undefined));
    expect([1]).toIncludeSameMembers([4]);
  });
  test('fails when custom equality does not match any of the values', () => {
    mockEqualityTester.mockReturnValue(false);
    expect(() => expect([1]).toIncludeSameMembers([1])).toThrowErrorMatchingSnapshot();
  });
});
