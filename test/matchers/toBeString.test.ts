import { runInNewContext } from 'vm';
import * as matcher from 'src/matchers/toBeString';

expect.extend(matcher);

describe('.toBeString', () => {
  test('passes when given a string literal', () => {
    expect('string type').toBeString();
  });

  test('passes when given an object of type string', () => {
    expect(new String('string type')).toBeString();
  });

  test('passes when given a boxed String from another realm', () => {
    expect(runInNewContext("new String('string type')")).toBeString();
  });

  test('fails when not given a string', () => {
    expect(() => expect(5).toBeString()).toThrowErrorMatchingSnapshot();
  });
});

describe('.not.toBeString', () => {
  test.each([
    [false],
    [0],
    [{}],
    [[]],
    [() => {}],
    [undefined],
    [null],
    [NaN],
    [{ [Symbol.toStringTag]: 'String' }],
    [Object.create(String.prototype)],
  ])('passes when not item is not of type string: %s', given => {
    expect(given).not.toBeString();
  });

  test('fails when given a string literal', () => {
    expect(() => expect('').not.toBeString()).toThrowErrorMatchingSnapshot();
  });

  test('fails when given an object of type string', () => {
    expect(() => expect(new String('string type')).not.toBeString()).toThrowErrorMatchingSnapshot();
  });
});

test('supports custom inverse asymmetric matchers with an implemented inverse', () => {
  expect(5).toEqual(expect.not.toBeString());
  expect(() => {
    // @ts-expect-error Jest only exposes anything() as a positive asymmetric matcher.
    expect.not.anything();
  }).toThrow(TypeError);
});
