import * as matcher from 'src/matchers/toContainOneOf';

expect.extend(matcher);

describe('.toContainOneOf', () => {
  test('matches any literal substring', () => {
    expect('a.b').toContainOneOf(['missing', '.']);
    expect('abc').not.toContainOneOf(['.', 'ABC']);
    expect('abc').not.toContainOneOf([]);
    expect('abc').toContainOneOf(['']);
  });

  test('rejects non-string receivers', () => {
    expect(null).not.toContainOneOf(['null']);
    expect(['abc']).not.toContainOneOf(['abc']);
    expect(() => expect(42).toContainOneOf(['42'])).toThrow('42');
  });

  test('reports the expected substrings on failure', () => {
    expect(() => expect('hello').toContainOneOf(['world', 'bye'])).toThrow('world');
    expect(() => expect('hello').not.toContainOneOf(['ell', 'bye'])).toThrow('ell');
  });
});
