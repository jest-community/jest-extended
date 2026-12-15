import * as matcher from 'src/matchers/toHaveBeenCalledTimesWith';

expect.extend(matcher);

describe('.toHaveBeenCalledTimesWith', () => {
  let mock: jest.Mock;
  beforeEach(() => {
    mock = jest.fn();
  });

  test('passes if mock was called the expected number of times with the expected value', () => {
    mock('hello');
    mock('hola');
    mock('hello');
    expect(mock).toHaveBeenCalledTimesWith(2, 'hello');
  });

  test('passes if mock was called the expected number of times with multiple arguments', () => {
    mock('hello', 'world!');
    mock('hello', 'there!');
    mock('hello', 'world!');
    expect(mock).toHaveBeenCalledTimesWith(2, 'hello', 'world!');
  });

  test('passes if mock was called the expected number of times with asymmetric matchers', () => {
    mock({ message: 'hello', id: 1 });
    mock({ message: 'hola', id: 2 });
    mock({ message: 'hello', id: 3 });
    expect(mock).toHaveBeenCalledTimesWith(2, expect.objectContaining({ message: 'hello' }));
  });

  test('passes if mock was called the expected number of times with no arguments', () => {
    mock();
    mock('hello');
    mock();
    expect(mock).toHaveBeenCalledTimesWith(2);
  });

  test('passes when expecting 0 calls with the given arguments', () => {
    mock('hola');
    expect(mock).toHaveBeenCalledTimesWith(0, 'hello');
  });

  test('passes if comparing `Map` and `Set` arguments', () => {
    mock(new Map([['key1', 'value1']]));
    mock(new Map([['key2', 'value2']]));
    mock(new Map([['key1', 'value1']]));
    expect(mock).toHaveBeenCalledTimesWith(2, new Map([['key1', 'value1']]));

    const setMock = jest.fn();
    setMock(new Set(['a', 'b']));
    setMock(new Set(['a', 'b']));
    expect(setMock).toHaveBeenCalledTimesWith(2, new Set(['a', 'b']));
  });

  test('fails if mock was called fewer times than expected with the given arguments', () => {
    mock('hello');
    mock('hola');
    expect(() => expect(mock).toHaveBeenCalledTimesWith(2, 'hello')).toThrowErrorMatchingSnapshot();
  });

  test('fails if mock was called more times than expected with the given arguments', () => {
    mock('hello');
    mock('hello');
    mock('hello');
    expect(() => expect(mock).toHaveBeenCalledTimesWith(2, 'hello')).toThrowErrorMatchingSnapshot();
  });

  test('fails if mock was never called when expecting at least one call', () => {
    expect(() => expect(mock).toHaveBeenCalledTimesWith(1, 'hello')).toThrowErrorMatchingSnapshot();
  });

  test('fails when given value is not a jest spy or mock', () => {
    const fn = () => {};
    expect(() => expect(fn).toHaveBeenCalledTimesWith(1, 'hello')).toThrowErrorMatchingSnapshot();
  });

  test('fails when times is negative', () => {
    expect(() => expect(mock).toHaveBeenCalledTimesWith(-1, 'hello')).toThrowErrorMatchingSnapshot();
  });

  test('fails when times is not an integer', () => {
    expect(() => expect(mock).toHaveBeenCalledTimesWith(1.5, 'hello')).toThrowErrorMatchingSnapshot();
  });
});

describe('.not.toHaveBeenCalledTimesWith', () => {
  let mock: jest.Mock;
  beforeEach(() => {
    mock = jest.fn();
  });

  test('passes if mock was called a different number of times with the expected arguments', () => {
    mock('hello');
    mock('hola');
    expect(mock).not.toHaveBeenCalledTimesWith(2, 'hello');
  });

  test('passes if mock was never invoked when expecting non-zero times', () => {
    expect(mock).not.toHaveBeenCalledTimesWith(1, 'hello');
  });

  test('fails if mock was called the exact number of times with the expected arguments', () => {
    mock('hello', 'world!');
    mock('hello', 'there!');
    mock('hello', 'world!');
    expect(() => expect(mock).not.toHaveBeenCalledTimesWith(2, 'hello', 'world!')).toThrowErrorMatchingSnapshot();
  });
});

(expect.addEqualityTesters ? describe : describe.skip)('toHaveBeenCalledTimesWith with custom equality tester', () => {
  let mockEqualityTester: jest.Mock;
  let mock: jest.Mock;

  beforeAll(() => {
    mockEqualityTester = jest.fn();
    expect.addEqualityTesters([mockEqualityTester]);
  });

  beforeEach(() => {
    mock = jest.fn();
  });

  afterEach(() => {
    mockEqualityTester.mockReset();
  });

  test('passes when custom equality matches the arguments', () => {
    mockEqualityTester.mockImplementation((a, b) => (a === 'x' && b === 'a' ? true : undefined));
    mock('a');
    mock('b');
    mock('a');
    expect(mock).toHaveBeenCalledTimesWith(2, 'x');
  });

  test('fails when custom equality does not match the arguments', () => {
    mockEqualityTester.mockImplementation((a, b) => (a === 'a' && b === 'a' ? false : undefined));
    mock('a');
    expect(() => expect(mock).toHaveBeenCalledTimesWith(1, 'a')).toThrowErrorMatchingSnapshot();
  });
});
