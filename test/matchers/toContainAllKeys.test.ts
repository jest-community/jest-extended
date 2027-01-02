import * as matcher from 'src/matchers/toContainAllKeys';

expect.extend(matcher);

const data = { a: 'hello', b: 'world' };

describe('.toContainAllKeys', () => {
  test('passes when given object contains all keys', () => {
    expect(data).toContainAllKeys(['a', 'b']);
  });

  test('fails when given object does not contain all keys', () => {
    expect(() => expect(data).toContainAllKeys(['a'])).toThrowErrorMatchingSnapshot();
  });

  test('fails when given an empty object', () => {
    expect(() => expect({}).toContainAllKeys(['a'])).toThrowErrorMatchingSnapshot();
  });

  test('fails when all of the object keys are matched, but there are additional keys ', () => {
    expect(() => expect(data).toContainAllKeys(['a', 'c'])).toThrowErrorMatchingSnapshot();
  });

  test('fails when actual is not an object', () => {
    expect(() => expect(null).toContainAllKeys(['a', 'b'])).toThrowErrorMatchingSnapshot();
    expect(() => expect(undefined).toContainAllKeys(['a', 'b'])).toThrowErrorMatchingSnapshot();
    expect(() => expect(42).toContainAllKeys(['a', 'b'])).toThrowErrorMatchingSnapshot();
    expect(() => expect(['a', 'b']).toContainAllKeys(['0', '1'])).toThrowErrorMatchingSnapshot();
  });

  test('fails when expected keys contain duplicates and miss one of the object keys', () => {
    expect(() => expect(data).toContainAllKeys(['a', 'a'])).toThrowErrorMatchingSnapshot();
  });

  test('passes when given asymmetric matchers for keys', () => {
    expect(data).toContainAllKeys([expect.any(String), 'b']);
    expect(data).toContainAllKeys([expect.stringMatching(/^a$/), expect.stringMatching(/^b$/)]);
    expect(data).toContainAllKeys([expect.any(String), expect.stringMatching(/^a$/)]);
  });

  test('rejects asymmetric matchers that cannot match distinct keys', () => {
    const actual = { a: 1, b: 2, c: 3 };
    const keys = [expect.any(String), expect.stringMatching(/^a$/), expect.stringMatching(/^a$/)];
    expect(actual).not.toContainAllKeys(keys);
    expect(() => expect(actual).toContainAllKeys(keys)).toThrow();
  });
});

describe('.not.toContainAllKeys', () => {
  test('passes when given object does not contain key', () => {
    expect(data).not.toContainAllKeys(['a']);
  });

  test('fails when given object contains all keys', () => {
    expect(() => expect(data).not.toContainAllKeys(['b', 'a'])).toThrowErrorMatchingSnapshot();
  });

  test('passes when actual is not an object', () => {
    expect(null).not.toContainAllKeys(['a', 'b']);
    expect(undefined).not.toContainAllKeys(['a', 'b']);
    expect(42).not.toContainAllKeys(['a', 'b']);
    expect(['a', 'b']).not.toContainAllKeys(['0', '1']);
  });

  test('passes when given asymmetric matchers that do not match all keys', () => {
    expect(data).not.toContainAllKeys([expect.stringMatching(/^c$/), 'b']);
    expect(data).not.toContainAllKeys([expect.stringMatching(/^a$/), expect.stringMatching(/^a$/)]);
  });
});

// Note - custom equality tester must be at the end of the file because once we add it, it cannot be removed
(expect.addEqualityTesters ? describe : describe.skip)('toContainAllKeys with custom equality tester', () => {
  let mockEqualityTester: jest.Mock;
  beforeAll(() => {
    mockEqualityTester = jest.fn();
    expect.addEqualityTesters([mockEqualityTester]);
  });
  afterEach(() => {
    mockEqualityTester.mockReset();
  });
  test('passes when custom equality matches one of the keys', () => {
    mockEqualityTester.mockImplementation((a, b) => (a === 'a' && b === 'x' ? true : undefined));
    expect(data).toContainAllKeys(['x', 'b']);
  });
  test('fails when custom equality does not match one of the keys', () => {
    mockEqualityTester.mockImplementation((a, b) => (a === 'a' && b === 'a' ? false : undefined));
    const keys = Object.keys(data);
    expect(() => expect(data).toContainAllKeys(keys)).toThrowErrorMatchingSnapshot();
  });
  test('requires distinct keys when using a custom equality tester', () => {
    mockEqualityTester.mockImplementation((a, b) => (a === 'a' && b === 'x' ? true : undefined));
    expect({ a: 1, b: 2, c: 3 }).not.toContainAllKeys([expect.any(String), 'x', 'x']);
  });
});
