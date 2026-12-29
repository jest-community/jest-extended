import * as matcher from 'src/matchers/toIncludeAllPartialMembers';

expect.extend(matcher);

describe('.toIncludeAllPartialMembers', () => {
  test('passes when array values matches the partial members of the set', () => {
    expect([{ hello: 'world' }, { foo: 'bar', baz: 'qux' }]).toIncludeAllPartialMembers([{ foo: 'bar' }]);
  });

  test.each([
    [1, 2],
    ['abc', 'ab'],
    [true, false],
    [null, undefined],
    [new Date(0), new Date(1)],
    [/a/, /b/],
    [new Set([1]), new Set([2])],
    [new Map([[1, 2]]), new Map([[1, 3]])],
    [new Error('a'), new Error('b')],
  ] as unknown[][])('compares members without entries as a whole: %p, %p', (value, other) => {
    expect([{ a: 1 }, value]).toIncludeAllPartialMembers([value, { a: 1 }]);
    expect([{ a: 1 }, value]).not.toIncludeAllPartialMembers([other]);
  });

  test('accepts asymmetric matchers as members', () => {
    expect([1, { a: 1, b: 2 }]).toIncludeAllPartialMembers([expect.any(Number), expect.objectContaining({ a: 1 })]);
    expect([1]).not.toIncludeAllPartialMembers([expect.any(String)]);
  });

  test('passes for non-string iterables', () => {
    expect(new Set([{ hello: 'world' }, { foo: 'bar', baz: 'qux' }])).toIncludeAllPartialMembers([{ foo: 'bar' }]);
    expect([{ hello: 'world' }, { foo: 'bar', baz: 'qux' }]).toIncludeAllPartialMembers(new Set([{ foo: 'bar' }]));
    function* gen() {
      yield { hello: 'world' };
      yield { foo: 'bar', baz: 'qux' };
    }
    expect(gen()).toIncludeAllPartialMembers([{ foo: 'bar' }]);
  });

  test('fails when array values do not contain any of the members of the set', () => {
    expect(() =>
      expect([{ hello: 'world' }, { foo: 'bar', baz: 'qux' }]).toIncludeAllPartialMembers([{ foo: 'qux' }]),
    ).toThrowErrorMatchingSnapshot();
  });

  test('fails when given object is not an array', () => {
    expect(() => expect(1).toIncludeAllPartialMembers([{ foo: 'bar' }])).toThrowErrorMatchingSnapshot();
  });

  test('fails when expected object is not an array', () => {
    expect(() =>
      // @ts-expect-error this is intentional for the test
      expect([{ hello: 'world' }, { foo: 'bar', baz: 'qux' }]).toIncludeAllPartialMembers(1),
    ).toThrowErrorMatchingSnapshot();
  });

  test('does not match strings as iterables', () => {
    expect('abc').not.toIncludeAllPartialMembers([{}]);
    // @ts-expect-error this is intentional for the test
    expect([{ a: 1 }]).not.toIncludeAllPartialMembers('a');
  });
});

describe('.not.toIncludeAllPartialMembers', () => {
  test('passes when array values does not contain any members of the set', () => {
    expect([{ hello: 'world' }, { foo: 'bar', baz: 'qux' }]).not.toIncludeAllPartialMembers([{ foo: 'qux' }]);
  });

  test('passes when given object is not an array', () => {
    expect(1).not.toIncludeAllPartialMembers([{ foo: 'bar' }]);
  });

  test('fails when array values matches the members of the set', () => {
    expect(() =>
      expect([{ hello: 'world' }, { foo: 'bar', baz: 'qux' }]).not.toIncludeAllPartialMembers([{ foo: 'bar' }]),
    ).toThrowErrorMatchingSnapshot();
  });
});

// Note - custom equality tester must be at the end of the file because once we add it, it cannot be removed
(expect.addEqualityTesters ? describe : describe.skip)('toIncludeAllPartialMembers with custom equality tester', () => {
  let mockEqualityTester: jest.Mock;
  beforeAll(() => {
    mockEqualityTester = jest.fn();
    expect.addEqualityTesters([mockEqualityTester]);
  });
  afterEach(() => {
    mockEqualityTester.mockReset();
  });
  test('passes when custom equality matches one of the values', () => {
    mockEqualityTester.mockImplementation((a, b) => (a === 'bar' && b === 'bla' ? true : undefined));
    expect([{ foo: 'bar' }]).toIncludeAllPartialMembers([{ foo: 'bla' }]);
  });
  test('fails when custom equality does not match any of the values', () => {
    mockEqualityTester.mockReturnValue(false);
    expect(() => expect([{ foo: 'bar' }]).toIncludeAllPartialMembers([{ foo: 'bar' }])).toThrowErrorMatchingSnapshot();
  });
});
