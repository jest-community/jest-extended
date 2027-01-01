import * as matcher from 'src/matchers/toEndWith';

expect.extend(matcher);

describe('.toEndWith', () => {
  test.each([3, /3/, new String('3')])('treats a non-string suffix as a mismatch (%p)', suffix => {
    const runtimeSuffix = suffix as unknown as string;

    expect(() => expect('123').toEndWith(runtimeSuffix)).toThrow('Expected string to end with:');
    expect('123').not.toEndWith(runtimeSuffix);
  });

  test('treats a non-string received value as a mismatch', () => {
    expect(123).not.toEndWith('3');
  });

  test('passes when string ends with given suffix', () => {
    expect('hello world').toEndWith('world');
  });

  test('fails when the string is shorter than the given suffix', () => {
    expect(() => expect('hello').toEndWith('hello world')).toThrowErrorMatchingSnapshot();
  });

  test('fails when string does not end with the given suffix', () => {
    expect(() => expect('hello world').toEndWith('hello')).toThrowErrorMatchingSnapshot();
  });
});

describe('.not.toEndWith', () => {
  test('passes when string does not end with the given suffix', () => {
    expect('hello world').not.toEndWith('hello');
  });

  test('passes when string is shorter than the given suffix', () => {
    expect('hello').not.toEndWith('hello world');
  });

  test('fails when string ends with given suffix', () => {
    expect(() => expect('hello world').not.toEndWith('world')).toThrowErrorMatchingSnapshot();
  });
});
