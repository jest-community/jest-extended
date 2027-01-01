import * as matcher from 'src/matchers/toIncludeMultiple';

expect.extend(matcher);

describe('.toIncludeMultiple', () => {
  test.each([['1'], [null], [[1]], [['1', new String('2')]], [new Array<string>(1)]])(
    'treats non-arrays and arrays with non-string elements as mismatches (%p)',
    substrings => {
      const runtimeSubstrings = substrings as unknown as readonly string[];

      expect(() => expect('123').toIncludeMultiple(runtimeSubstrings)).toThrow(
        'Expected string to contain all substrings:',
      );
      expect('123').not.toIncludeMultiple(runtimeSubstrings);
    },
  );

  test('accepts an empty list of substrings for a primitive string', () => {
    expect('123').toIncludeMultiple([]);
    expect(123).not.toIncludeMultiple([]);
  });

  test('passes when string includes all substrings', () => {
    expect('hello world').toIncludeMultiple(['world', 'hello']);
  });

  test('fails when string does not include all substrings', () => {
    expect(() => expect('hello world').toIncludeMultiple(['hello', 'world', 'bob'])).toThrowErrorMatchingSnapshot();
  });
});

describe('.not.toIncludeMultiple', () => {
  test('passes when string does not include all substrings', () => {
    expect('hello world').not.toIncludeMultiple(['world', 'hello', 'bob']);
  });

  test('fails when string includes all substrings', () => {
    expect(() => expect('hello world').not.toIncludeMultiple(['hello', 'world'])).toThrowErrorMatchingSnapshot();
  });
});
