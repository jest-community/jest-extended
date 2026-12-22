import * as matcher from 'src/matchers/toBeObject';

expect.extend(matcher);

describe('.toBeObject', () => {
  test('passes when given an object', () => {
    expect({}).toBeObject();
    expect(Object.create(null)).toBeObject();
  });

  test.each([[false], [''], [0], [() => {}], [undefined], [NaN], [[1, 2, 3]]])(
    'fails when not given an object: %s',
    given => {
      expect(() => expect(given).toBeObject()).toThrowErrorMatchingSnapshot();
    },
  );
});

describe('.not.toBeObject', () => {
  test.each([[false], [''], [0], [() => {}], [undefined], [NaN], [[1, 2, 3]]])(
    'passes when not given an object: %s',
    given => {
      expect(given).not.toBeObject();
    },
  );

  test('fails when given an object', () => {
    expect(() => expect({}).not.toBeObject()).toThrowErrorMatchingSnapshot();
  });

  test.each([null, new Date(), /foo/, new Map([['a', 1]]), new Set([1]), new Error('err')])(
    'passes for null and built-in non-plain objects: %p',
    given => {
      expect(given).not.toBeObject();
      expect(() => expect(given).toBeObject()).toThrow('Expected value to be an object');
    },
  );
});
