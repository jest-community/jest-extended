import * as matcher from 'src/matchers/toIncludeRepeated';

expect.extend(matcher);

const string = 'hello world';

describe('.toIncludeRepeated', () => {
  test.each([1, /1/, new String('1')])('treats a non-string substring as a mismatch (%p)', substring => {
    const runtimeSubstring = substring as unknown as string;

    expect(() => expect('123').toIncludeRepeated(runtimeSubstring, 1)).toThrow('Expected a primitive string substring');
    expect('123').not.toIncludeRepeated(runtimeSubstring, 1);
  });

  test.each(['1', Symbol('1')])('treats a non-number occurrence count as a mismatch (%p)', occurrences => {
    const runtimeOccurrences = occurrences as unknown as number;

    expect(() => expect('123').toIncludeRepeated('1', runtimeOccurrences)).toThrow('a numeric occurrence count');
    expect('123').not.toIncludeRepeated('1', runtimeOccurrences);
  });

  test('treats a non-string received value as a mismatch', () => {
    expect(123).not.toIncludeRepeated('1', 1);
  });

  test.each([
    ['a..', '.'],
    ['a[b[', '['],
    ['a[.]b[.].', '[.]'],
    ['a\\db\\d', '\\d'],
    ['^$.*+?()[]{}|\\^$.*+?()[]{}|\\', '^$.*+?()[]{}|\\'],
  ])('counts literal occurrences of %j containing %j', (actual, substring) => {
    expect(actual).toIncludeRepeated(substring, 2);
    expect(actual).not.toIncludeRepeated(substring, 3);
  });

  test('counts non-overlapping occurrences', () => {
    expect('aaa').toIncludeRepeated('aa', 1);
  });

  test('counts empty substrings at every boundary', () => {
    expect('abc').toIncludeRepeated('', 4);
    expect('').toIncludeRepeated('', 1);
  });

  test('passes when a string includes a given substring 1 time', () => {
    expect(string).toIncludeRepeated('ell', 1);
  });

  test('passes when a string includes a given substring 3 times', () => {
    expect(string).toIncludeRepeated('l', 3);
  });

  test('fails when given string does not include given substring', () => {
    expect(() => expect(string).toIncludeRepeated('bob', 1)).toThrowErrorMatchingSnapshot();
  });

  test('fails when given string does not have a given substring the correct number of times', () => {
    expect(() => expect(string).toIncludeRepeated('world', 2)).toThrowErrorMatchingSnapshot();
  });
});

describe('.not.toIncludeRepeated', () => {
  test('fails when given string includes given substring 1 time', () => {
    expect(() => expect(string).not.toIncludeRepeated('ell', 1)).toThrowErrorMatchingSnapshot();
  });

  test('fails when given string includes given substring to the given occurrences', () => {
    expect(() => expect(string).not.toIncludeRepeated('l', 3)).toThrowErrorMatchingSnapshot();
  });

  test('passes when given string does not include given substring', () => {
    expect(string).not.toIncludeRepeated('bob', 1);
  });

  test('passes when given string does not have a given substring the correct number of times', () => {
    expect(string).not.toIncludeRepeated('world', 2);
  });
});
