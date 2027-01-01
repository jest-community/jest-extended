import * as matcher from 'src/matchers/toStartWith';

expect.extend(matcher);

describe('.toStartWith', () => {
  test.each([1, /1/, new String('1')])('treats a non-string prefix as a mismatch (%p)', prefix => {
    const runtimePrefix = prefix as unknown as string;

    expect(() => expect('123').toStartWith(runtimePrefix)).toThrow('Expected string to start with:');
    expect('123').not.toStartWith(runtimePrefix);
  });

  test('treats a non-string received value as a mismatch', () => {
    expect(123).not.toStartWith('1');
  });

  test('passes when string starts with given prefix', () => {
    expect('hello world').toStartWith('hello');
  });

  test('fails when the string is shorter than the given prefix', () => {
    expect(() => expect('hello').toStartWith('hello world')).toThrowErrorMatchingSnapshot();
  });

  test('fails when string does not start with the given prefix', () => {
    expect(() => expect('hello world').toStartWith('world')).toThrowErrorMatchingSnapshot();
  });
});

describe('.not.toStartWith', () => {
  test('passes when string does not start with the given prefix', () => {
    expect('hello world').not.toStartWith('world');
  });

  test('passes when string is shorter than the given prefix', () => {
    expect('hello').not.toStartWith('hello world');
  });

  test('fails when string starts with given prefix', () => {
    expect(() => expect('hello world').not.toStartWith('hello')).toThrowErrorMatchingSnapshot();
  });
});
