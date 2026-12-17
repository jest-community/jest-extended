import {
  areAllPrimitives,
  contains,
  containsEntry,
  determinePropertyMessage,
  isJestMockOrSpy,
  isObject,
  toArray,
  toPrimitiveKey,
} from 'src/utils';

let equals;

try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  equals = require('@jest/expect-utils').equals;
} catch (error: any) {
  if (error.code === 'MODULE_NOT_FOUND') {
    // eslint-disable-next-line import/no-unresolved, @typescript-eslint/no-require-imports
    equals = require('expect/build/jasmineUtils').equals;
  } else {
    throw error;
  }
}

describe('Utils', () => {
  describe('.contains', () => {
    const fn = () => {};
    const array = [1, 0, '', 'hello', false, true, undefined, null, NaN, fn, { foo: 'bar' }, ['foo']];
    const testRows = array.map(item => [item]);

    test.each(testRows)('returns true when array contains given value: %s', value => {
      expect(contains(equals, array, value)).toBe(true);
    });

    test.each(testRows)('returns false when array does not contain given value: %s', value => {
      expect(contains(equals, [], value)).toBe(false);
    });
  });

  describe('.determinePropertyMessage', () => {
    test("returns error message 'Not Accessible' if the value doesn't have a length property", () => {
      const un = undefined;

      expect(determinePropertyMessage(un, 'length')).toBe('Not Accessible');
    });

    {
      const length = 5;

      const arr = new Array(length).fill(0);
      test('returns property when it has one', () => {
        expect(determinePropertyMessage(arr, 'length')).toBe(length);
      });
    }

    {
      const arr: any[] = [];

      test('returns property when it has a falsy one', () => {
        expect(determinePropertyMessage(arr, 'length')).toBe(0);
      });
    }

    {
      const date = new Date();
      const errorMessage = 'bob';

      test('returns custom error message when it is passed one', () => {
        expect(determinePropertyMessage(date, 'length', errorMessage)).toBe(errorMessage);
      });
    }
  });

  describe('.isJestMockOrSpy', () => {
    test('returns true if value is a jest mock', () => {
      const spy = jest.fn();
      expect(isJestMockOrSpy(spy)).toBe(true);
    });

    test('returns false if value is not a jest mock', () => {
      const fn = () => {};
      expect(isJestMockOrSpy(fn)).toBe(false);
    });
  });

  describe('.containsEntry', () => {
    test('returns true when object contains given entry', () => {
      expect(containsEntry(equals, { foo: 'bar' }, ['foo', 'bar'])).toBe(true);
    });

    test('returns false when object does not contain given entry', () => {
      expect(containsEntry(equals, { foo: 'bar' }, ['foo', 'baz'])).toBe(false);
    });

    test('returns false when object does not have given key', () => {
      expect(containsEntry(equals, { foo: 'bar' }, ['bar', 'bar'])).toBe(false);
    });

    test('returns false if obj is null', () => {
      expect(containsEntry(equals, null, ['foo', 'bar'])).toBe(false);
    });

    test('returns false if obj is undefined', () => {
      expect(containsEntry(equals, undefined, ['foo', 'bar'])).toBe(false);
    });

    test('returns true for objects without hasOwnProperty', () => {
      const obj = Object.create(null);
      obj.foo = 'bar';
      expect(containsEntry(equals, obj, ['foo', 'bar'])).toBe(true);
    });
  });

  describe('.toArray', () => {
    test('returns the same reference when given an array', () => {
      const array = [1, 2, 3];
      expect(toArray(array)).toBe(array);
    });

    test('converts non-string iterables to arrays', () => {
      expect(toArray(new Set([1, 2, 3]))).toEqual([1, 2, 3]);
      expect(
        toArray(
          new Map([
            ['a', 1],
            ['b', 2],
          ]),
        ),
      ).toEqual([
        ['a', 1],
        ['b', 2],
      ]);
      expect(toArray(new Int32Array([1, 2, 3]))).toEqual([1, 2, 3]);
      function* gen() {
        yield 1;
        yield 2;
      }
      expect(toArray(gen())).toEqual([1, 2]);
    });

    test('returns undefined for strings', () => {
      expect(toArray('')).toBeUndefined();
      expect(toArray('abc')).toBeUndefined();
      expect(toArray(new String('abc'))).toBeUndefined();
    });

    test('returns undefined for non-iterables', () => {
      expect(toArray(null)).toBeUndefined();
      expect(toArray(undefined)).toBeUndefined();
      expect(toArray(true)).toBeUndefined();
      expect(toArray(123)).toBeUndefined();
      expect(toArray({})).toBeUndefined();
    });
  });

<<<<<<< HEAD
  describe('.isObject', () => {
    class Custom {}

    test.each([{}, { a: 1 }, Object.create(null), new Custom()])('returns true for plain or class object: %p', val => {
      expect(isObject(val)).toBe(true);
    });

    test.each([
      null,
      undefined,
      false,
      0,
      'str',
      Symbol('s'),
      () => {},
      [],
      new Date(),
      /foo/,
      new Map([['a', 1]]),
      new Set([1]),
      new Error('err'),
    ])('returns false for non-object or built-in type: %p', val => {
      expect(isObject(val)).toBe(false);
=======
  describe('.toPrimitiveKey', () => {
    test('maps -0 to a distinct key from +0', () => {
      expect(toPrimitiveKey(-0)).not.toBe(toPrimitiveKey(0));
      expect(toPrimitiveKey(-0)).toBe(toPrimitiveKey(-0));
    });

    test('returns other primitive values unchanged', () => {
      const sym = Symbol('test');
      expect(toPrimitiveKey(0)).toBe(0);
      expect(toPrimitiveKey(1)).toBe(1);
      expect(toPrimitiveKey(NaN)).toBeNaN();
      expect(toPrimitiveKey('abc')).toBe('abc');
      expect(toPrimitiveKey(true)).toBe(true);
      expect(toPrimitiveKey(null)).toBeNull();
      expect(toPrimitiveKey(undefined)).toBeUndefined();
      expect(toPrimitiveKey(1n)).toBe(1n);
      expect(toPrimitiveKey(sym)).toBe(sym);
    });
  });

  describe('.areAllPrimitives', () => {
    test('returns true when all elements are primitives', () => {
      expect(areAllPrimitives([])).toBe(true);
      expect(areAllPrimitives([null, undefined, true, false, 0, -0, 1, NaN, 'a', 1n, Symbol('s')])).toBe(true);
    });

    test('returns false when any element is an object, function, boxed primitive, or asymmetric matcher', () => {
      expect(areAllPrimitives([1, {}])).toBe(false);
      expect(areAllPrimitives([1, []])).toBe(false);
      expect(areAllPrimitives([1, () => {}])).toBe(false);
      expect(areAllPrimitives([1, new String('a')])).toBe(false);
      expect(areAllPrimitives([1, new Number(1)])).toBe(false);
      expect(areAllPrimitives([1, expect.any(Number)])).toBe(false);
>>>>>>> 4449b54 (perf: add primitive Set/Map fast path to value and member matchers)
    });
  });
});
