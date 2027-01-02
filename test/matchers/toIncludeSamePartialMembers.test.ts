import * as matcher from 'src/matchers/toIncludeSamePartialMembers';

expect.extend(matcher);

describe('.toIncludeSamePartialMembers', () => {
  test('passes when array values matches the partial members of the set', () => {
    expect([{ hello: 'world' }, { foo: 'bar', baz: 'qux' }]).toIncludeSamePartialMembers([
      { hello: 'world' },
      { foo: 'bar' },
    ]);
  });

  test('passes when array values matches the partial members of the set in different order', () => {
    expect([{ hello: 'world' }, { foo: 'bar', baz: 'qux' }]).toIncludeSamePartialMembers([
      { foo: 'bar' },
      { hello: 'world' },
    ]);
  });

  test('passes when a looser partial member comes before a stricter one', () => {
    expect([{ a: 1, b: 2 }, { a: 1 }]).toIncludeSamePartialMembers([{ a: 1 }, { a: 1, b: 2 }]);
    expect([{ a: 1, b: 2 }, { b: 2, c: 3 }, { a: 1 }]).toIncludeSamePartialMembers([
      { a: 1 },
      { b: 2 },
      { b: 2, c: 3 },
    ]);
  });

  test('fails when re-pairing cannot satisfy all partial members', () => {
    expect([{ a: 1, b: 2 }, { c: 3 }]).not.toIncludeSamePartialMembers([{ a: 1 }, { a: 1, b: 2 }]);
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
    expect([{ a: 1 }, value]).toIncludeSamePartialMembers([value, { a: 1 }]);
    expect([{ a: 1 }, value]).not.toIncludeSamePartialMembers([other, { a: 1 }]);
  });

  test('accepts asymmetric matchers as members', () => {
    expect([1, { a: 1, b: 2 }]).toIncludeSamePartialMembers([expect.objectContaining({ a: 1 }), expect.any(Number)]);
    expect([1]).not.toIncludeSamePartialMembers([expect.any(String)]);
  });

  test('passes for non-string iterables', () => {
    expect(new Set([{ hello: 'world' }, { foo: 'bar', baz: 'qux' }])).toIncludeSamePartialMembers([
      { foo: 'bar' },
      { hello: 'world' },
    ]);
    expect([{ hello: 'world' }, { foo: 'bar', baz: 'qux' }]).toIncludeSamePartialMembers(
      new Set([{ foo: 'bar' }, { hello: 'world' }]),
    );
    function* gen() {
      yield { hello: 'world' };
      yield { foo: 'bar', baz: 'qux' };
    }
    expect(gen()).toIncludeSamePartialMembers([{ foo: 'bar' }, { hello: 'world' }]);
  });

  test('fails when array values do not contain any of the members of the set', () => {
    expect(() =>
      expect([{ hello: 'world' }, { foo: 'bar', baz: 'qux' }]).toIncludeSamePartialMembers([{ foo: 'qux' }]),
    ).toThrowErrorMatchingSnapshot();
  });

  test('fails when array values contain only some members of the set', () => {
    expect(() =>
      expect([{ hello: 'world' }, { foo: 'bar', baz: 'qux' }]).toIncludeSamePartialMembers([{ hello: 'world' }]),
    ).toThrowErrorMatchingSnapshot();
    expect(() =>
      expect([{ a: 1 }, { b: 2 }, { c: 3 }]).toIncludeSamePartialMembers([{ a: 1 }, { d: 4 }, { b: 2 }]),
    ).toThrowErrorMatchingSnapshot();
  });

  test('fails when given object is not an array', () => {
    expect(() => expect(1).toIncludeSamePartialMembers([{ foo: 'bar' }])).toThrowErrorMatchingSnapshot();
  });

  test('fails when expected object is not an array', () => {
    expect(() =>
      // @ts-expect-error this is intentional for the test
      expect([{ hello: 'world' }, { foo: 'bar', baz: 'qux' }]).toIncludeSamePartialMembers(1),
    ).toThrowErrorMatchingSnapshot();
  });

  test('does not match strings as iterables', () => {
    expect('a').not.toIncludeSamePartialMembers([{}]);
    // @ts-expect-error this is intentional for the test
    expect([{ a: 1 }]).not.toIncludeSamePartialMembers('a');
  });
});

describe('.not.toIncludeSamePartialMembers', () => {
  test('passes when array values does not contain any members of the set', () => {
    expect([{ hello: 'world' }, { foo: 'bar', baz: 'qux' }]).not.toIncludeSamePartialMembers([{ foo: 'qux' }]);
  });

  test('passes when array values contain only some of members of the set', () => {
    expect([{ hello: 'world' }, { foo: 'bar', baz: 'qux' }]).not.toIncludeSamePartialMembers([{ hello: 'world' }]);
    expect([{ a: 1 }, { b: 2 }, { c: 3 }]).not.toIncludeSamePartialMembers([{ a: 1 }, { d: 4 }, { b: 2 }]);
  });

  test('passes when given object is not an array', () => {
    expect(1).not.toIncludeSamePartialMembers([{ foo: 'bar' }]);
  });

  test('fails when array values matches the members of the set', () => {
    expect(() =>
      expect([{ hello: 'world' }, { foo: 'bar', baz: 'qux' }]).not.toIncludeSamePartialMembers([
        { hello: 'world' },
        { foo: 'bar' },
      ]),
    ).toThrowErrorMatchingSnapshot();
  });
});

// Note - custom equality tester must be at the end of the file because once we add it, it cannot be removed
(expect.addEqualityTesters ? describe : describe.skip)(
  'toIncludeSamePartialMembers with custom equality tester',
  () => {
    let mockEqualityTester: jest.Mock;
    beforeAll(() => {
      mockEqualityTester = jest.fn();
      expect.addEqualityTesters([mockEqualityTester]);
    });
    afterEach(() => {
      mockEqualityTester.mockReset();
    });
    test('passes when custom equality matches the value', () => {
      mockEqualityTester.mockImplementation((a, b) => (a === 'world' && b === 'duck' ? true : undefined));
      expect([{ hello: 'world' }, { foo: 'bar', baz: 'qux' }]).toIncludeSamePartialMembers([
        { hello: 'duck' },
        { foo: 'bar' },
      ]);
    });
    test('fails when custom equality does not match one of the values', () => {
      mockEqualityTester.mockImplementation((a, b) => (a === 'world' && b === 'world' ? false : undefined));
      expect(() =>
        expect([{ hello: 'world' }, { foo: 'bar', baz: 'qux' }]).toIncludeSamePartialMembers([
          { hello: 'world' },
          { foo: 'bar' },
        ]),
      ).toThrowErrorMatchingSnapshot();
    });
  },
);
