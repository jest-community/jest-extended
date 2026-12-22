import * as matcher from 'src/matchers/toContainAllValues';

expect.extend(matcher);

const shallow = {
  hello: 'world',
  foo: 0,
  bar: false,
};
const deep = {
  message: shallow,
  donald: 'duck',
};
const deepArray = {
  message: [shallow],
  donald: 'duck',
};

describe('.toContainAllValues', () => {
  test('passes when given object contains primitive values', () => {
    expect(shallow).toContainAllValues(['world', 0, false]);
  });

  test('passes when given object contains all values including objects', () => {
    expect(deep).toContainAllValues([{ hello: 'world', foo: 0, bar: false }, 'duck']);
  });

  test('passes when given object contains all values including arrays', () => {
    expect(deepArray).toContainAllValues(['duck', [{ hello: 'world', foo: 0, bar: false }]]);
  });

  test('fails when given object does not contain all primitive values', () => {
    expect(() => expect(shallow).toContainAllValues(['hello', 0, false])).toThrowErrorMatchingSnapshot();
    expect(() => expect(shallow).toContainAllValues(['world', 0])).toThrowErrorMatchingSnapshot();
  });

  test('fails when given object does not contain all values including objects', () => {
    expect(() => expect(deep).toContainAllValues([{ hello: 'world' }])).toThrowErrorMatchingSnapshot();
  });

  test('fails when given object does not contain all values including arrays', () => {
    expect(() => expect(deepArray).toContainAllValues(['duck', [{ hello: 'world' }]])).toThrowErrorMatchingSnapshot();
  });

  test('fails when actual is not an object', () => {
    expect(() => expect(null).toContainAllValues(['world', 0, false])).toThrowErrorMatchingSnapshot();
    expect(() => expect(42).toContainAllValues(['world', 0, false])).toThrowErrorMatchingSnapshot();
  });

  test('passes when given object and expected values contain the same duplicates', () => {
    expect({ a: 1, b: 1 }).toContainAllValues([1, 1]);
  });

  test('passes when a looser expected value comes before a stricter one', () => {
    expect({ a: 1, b: 'x' }).toContainAllValues([expect.anything(), 1]);
    expect({ a: { x: 1, y: 2 }, b: { y: 2, z: 3 }, c: { x: 1 } }).toContainAllValues([
      expect.objectContaining({ x: 1 }),
      expect.objectContaining({ y: 2 }),
      { y: 2, z: 3 },
    ]);
  });

  test('fails when re-pairing cannot satisfy all expected values', () => {
    expect({ a: 1, b: 'x' }).not.toContainAllValues([expect.any(Number), 1]);
  });

  test('fails when given object has duplicate values and expected has a value not in the object', () => {
    expect(() => expect({ a: 1, b: 1 }).toContainAllValues([1, 2])).toThrowErrorMatchingSnapshot();
  });

  test('handles -0, +0, and NaN consistently with Jest equality', () => {
    expect({ a: -0, b: 0, c: NaN }).toContainAllValues([NaN, 0, -0]);
    expect({ a: -0 }).not.toContainAllValues([0]);
    expect({ a: 0 }).not.toContainAllValues([-0]);
  });

  test('falls back for asymmetric matchers', () => {
    expect({ a: 1, b: 'two' }).toContainAllValues([expect.any(String), expect.any(Number)]);
    expect({ a: 1, b: 'two' }).not.toContainAllValues([expect.any(Boolean), 1]);
  });

  test('fails when given object and expected values have the same unique values with different duplicate counts', () => {
    expect(() => expect({ a: 1, b: 1, c: 2 }).toContainAllValues([1, 2, 2])).toThrowErrorMatchingSnapshot();
  });
});

describe('.not.toContainAllValues', () => {
  test('passes when given object does not contain all primitive values', () => {
    expect(shallow).not.toContainAllValues(['foo', 0]);
  });

  test('passes when given object does not contain all values including objects', () => {
    expect(deep).not.toContainAllValues(['duck', { foo: 'bar' }]);
  });

  test('passes when given object does not contain all values including arrays', () => {
    expect(deepArray).not.toContainAllValues(['duck', [{ foo: 'bar' }]]);
  });

  test('fails when given object contains primitive values', () => {
    expect(() => expect(shallow).not.toContainAllValues(['world', 0, false])).toThrowErrorMatchingSnapshot();
  });

  test('fails when given object contains all values including objects', () => {
    expect(() =>
      expect(deep).not.toContainAllValues([{ hello: 'world', foo: 0, bar: false }, 'duck']),
    ).toThrowErrorMatchingSnapshot();
  });

  test('fails when given object contains all values including arrays', () => {
    expect(() =>
      expect(deepArray).not.toContainAllValues(['duck', [{ hello: 'world', foo: 0, bar: false }]]),
    ).toThrowErrorMatchingSnapshot();
  });

  test('passes when actual is not an object', () => {
    expect(() => expect(null).not.toContainAllValues(['world', 0, false]));
    expect(() => expect(42).not.toContainAllValues(['world', 0, false]));
  });
});

// Note - custom equality tester must be at the end of the file because once we add it, it cannot be removed
(expect.addEqualityTesters ? describe : describe.skip)('toContainAllValues with custom equality tester', () => {
  let mockEqualityTester: jest.Mock;
  beforeAll(() => {
    mockEqualityTester = jest.fn();
    expect.addEqualityTesters([mockEqualityTester]);
  });
  afterEach(() => {
    mockEqualityTester.mockReset();
  });
  test('passes when custom equality matches one of the values', () => {
    mockEqualityTester.mockImplementation((a, b) => (a === 'duck' && b === 'world' ? true : undefined));
    expect(shallow).toContainAllValues(['duck', 0, false]);
  });
  test('fails when custom equality does not match one of the values', () => {
    mockEqualityTester.mockImplementation((a, b) => (a === 'world' && b === 'world' ? false : undefined));
    const values = Object.values(shallow);
    expect(() => expect(shallow).toContainAllValues(values)).toThrowErrorMatchingSnapshot();
  });
});
