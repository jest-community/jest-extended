import * as matcher from 'src/matchers/toEqualCaseInsensitive';

expect.extend(matcher);

describe('.toEqualCaseInsensitive', () => {
  test('passes if strings are equal despite case', () => {
    expect('a').toEqualCaseInsensitive('A');
    expect('aaAA').toEqualCaseInsensitive('aaaa');
    expect('HELLO WORLD').toEqualCaseInsensitive('hello world');
    expect('hello world').toEqualCaseInsensitive('HELLO WORLD');
    expect(() => expect('aaaa').toEqualCaseInsensitive('bbbb')).toThrowErrorMatchingSnapshot();
  });

  test.each([
    [123, '123'],
    [null, 'NULL'],
    [{}, '[OBJECT OBJECT]'],
    [new String('hello'), 'HELLO'],
  ])('requires a primitive string as the received value (%p)', (actual, expected) => {
    expect(() => expect(actual).toEqualCaseInsensitive(expected)).toThrow();
    expect(actual).not.toEqualCaseInsensitive(expected);
  });

  test.each([
    ['123', 123],
    ['HELLO', new String('hello')],
  ])('requires a primitive string as the expected value for %p (%p)', (actual, expected) => {
    const runtimeExpected = expected as unknown as string;

    expect(() => expect(actual).toEqualCaseInsensitive(runtimeExpected)).toThrow();
    expect(actual).not.toEqualCaseInsensitive(runtimeExpected);
  });
});

describe('.not.toEqualCaseInsensitive', () => {
  test('fails if strings do not match', () => {
    expect('hello world').not.toEqualCaseInsensitive('hello');
    expect(() => expect('aaaa').not.toEqualCaseInsensitive('aaaa')).toThrowErrorMatchingSnapshot();
  });
});
