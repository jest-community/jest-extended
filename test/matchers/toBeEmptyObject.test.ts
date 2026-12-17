import * as matcher from 'src/matchers/toBeEmptyObject';

expect.extend(matcher);

describe('.toBeEmptyObject', () => {
  test('passes when given an empty object', () => {
    expect({}).toBeEmptyObject();
    expect(Object.create(null)).toBeEmptyObject();
  });

  test('fails when not given an empty object', () => {
    expect(() => expect({ property1: 'something' }).toBeEmptyObject()).toThrowErrorMatchingSnapshot();
  });

  test('fails when not given an object', () => {
    expect(() => expect(null).toBeEmptyObject()).toThrowErrorMatchingSnapshot();
    expect(() => expect([42]).toBeEmptyObject()).toThrowErrorMatchingSnapshot();
    expect(() => expect(42).toBeEmptyObject()).toThrowErrorMatchingSnapshot();
  });

  test.each([new Date(), /foo/, new Map([['a', 1]]), new Set([1]), new Error('err')])(
    'fails for built-in non-plain object: %p',
    given => {
      expect(() => expect(given).toBeEmptyObject()).toThrow('Expected value to be an empty object');
      expect(given).not.toBeEmptyObject();
    },
  );
});

describe('.not.toBeEmptyObject', () => {
  test('passes when not given an empty object', () => {
    expect({ property1: 'something' }).not.toBeEmptyObject();
  });

  test('fails when given an empty object', () => {
    expect(() => expect({}).not.toBeEmptyObject()).toThrowErrorMatchingSnapshot();
  });

  test('passes when not given an object', () => {
    expect(() => expect(null).not.toBeEmptyObject());
    expect(() => expect([42]).not.toBeEmptyObject());
    expect(() => expect(42).not.toBeEmptyObject());
  });
});
