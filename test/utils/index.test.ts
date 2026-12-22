import { runInNewContext } from 'vm';
import {
  areAllPrimitives,
  contains,
  containsEntry,
  determinePropertyMessage,
  isBoxedBoolean,
  isBoxedString,
  isError,
  isInstanceOfError,
  isJestMockOrSpy,
  isObject,
  isRegExp,
  toArray,
  toSameValueKey,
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
      expect(toArray(runInNewContext("new String('abc')"))).toBeUndefined();
    });

    test('returns undefined for non-iterables', () => {
      expect(toArray(null)).toBeUndefined();
      expect(toArray(undefined)).toBeUndefined();
      expect(toArray(true)).toBeUndefined();
      expect(toArray(123)).toBeUndefined();
      expect(toArray({})).toBeUndefined();
    });
  });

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
    });
  });

  describe('.toSameValueKey', () => {
    test('maps -0 to a distinct key from +0', () => {
      expect(toSameValueKey(-0)).not.toBe(toSameValueKey(0));
      expect(toSameValueKey(-0)).toBe(toSameValueKey(-0));
    });

    test('returns other primitive values unchanged', () => {
      const sym = Symbol('test');
      expect(toSameValueKey(0)).toBe(0);
      expect(toSameValueKey(1)).toBe(1);
      expect(toSameValueKey(NaN)).toBeNaN();
      expect(toSameValueKey('abc')).toBe('abc');
      expect(toSameValueKey(true)).toBe(true);
      expect(toSameValueKey(null)).toBeNull();
      expect(toSameValueKey(undefined)).toBeUndefined();
      expect(toSameValueKey(1n)).toBe(1n);
      expect(toSameValueKey(sym)).toBe(sym);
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
    });
  });

  describe('.isBoxedString', () => {
    test('returns true for same-realm and cross-realm boxed strings', () => {
      expect(isBoxedString(new String('abc'))).toBe(true);
      expect(isBoxedString(runInNewContext("new String('abc')"))).toBe(true);
    });

    test('returns false for primitives and non-String objects', () => {
      expect(isBoxedString('abc')).toBe(false);
      expect(isBoxedString(null)).toBe(false);
      expect(isBoxedString(undefined)).toBe(false);
      expect(isBoxedString({})).toBe(false);
      expect(isBoxedString(Object.create(String.prototype))).toBe(false);
      expect(isBoxedString({ [Symbol.toStringTag]: 'String' })).toBe(false);
    });
  });

  describe('.isBoxedBoolean', () => {
    test('returns true for same-realm and cross-realm boxed booleans', () => {
      expect(isBoxedBoolean(new Boolean(true))).toBe(true);
      expect(isBoxedBoolean(runInNewContext('new Boolean(false)'))).toBe(true);
    });

    test('returns false for primitives and non-Boolean objects', () => {
      expect(isBoxedBoolean(true)).toBe(false);
      expect(isBoxedBoolean(null)).toBe(false);
      expect(isBoxedBoolean(undefined)).toBe(false);
      expect(isBoxedBoolean({})).toBe(false);
      expect(isBoxedBoolean(Object.create(Boolean.prototype))).toBe(false);
      expect(isBoxedBoolean({ [Symbol.toStringTag]: 'Boolean' })).toBe(false);
    });
  });

  describe('.isRegExp', () => {
    test('returns true for same-realm and cross-realm RegExps', () => {
      expect(isRegExp(/abc/)).toBe(true);
      expect(isRegExp(runInNewContext('/abc/g'))).toBe(true);
    });

    test('returns false for primitives, RegExp.prototype, and non-RegExp objects', () => {
      expect(isRegExp('abc')).toBe(false);
      expect(isRegExp(null)).toBe(false);
      expect(isRegExp(undefined)).toBe(false);
      expect(isRegExp(RegExp.prototype)).toBe(false);
      expect(isRegExp(Object.create(RegExp.prototype))).toBe(false);
      expect(isRegExp({ [Symbol.toStringTag]: 'RegExp' })).toBe(false);
    });
  });

  describe('.isError', () => {
    test('returns true for same-realm and cross-realm Errors', () => {
      expect(isError(new Error('boom'))).toBe(true);
      expect(isError(runInNewContext("new TypeError('boom')"))).toBe(true);
    });

    test('returns false for non-Errors', () => {
      expect(isError(null)).toBe(false);
      expect(isError('boom')).toBe(false);
      expect(isError({})).toBe(false);
    });
  });

  describe('.isInstanceOfError', () => {
    test('matches same-realm and cross-realm built-in Errors and subclasses', () => {
      const crossTypeError = runInNewContext("new TypeError('boom')");
      const crossSubTypeError = runInNewContext("class SubTypeError extends TypeError {}; new SubTypeError('boom')");
      expect(isInstanceOfError(new TypeError('boom'), TypeError)).toBe(true);
      expect(isInstanceOfError(crossTypeError, TypeError)).toBe(true);
      expect(isInstanceOfError(crossTypeError, Error)).toBe(true);
      expect(isInstanceOfError(crossSubTypeError, TypeError)).toBe(true);
      expect(isInstanceOfError(crossSubTypeError, Error)).toBe(true);
    });

    test('returns false for mismatched error types, non-errors, and cross-realm custom classes', () => {
      class CustomError extends Error {}
      const crossCustom = runInNewContext("class CustomError extends Error {}; new CustomError('boom')");
      const crossRangeError = runInNewContext("new RangeError('boom')");
      const noCtorProto = Object.create(null);
      const weirdCrossError = runInNewContext("new Error('boom')");
      Object.setPrototypeOf(weirdCrossError, noCtorProto);

      expect(isInstanceOfError(crossRangeError, TypeError)).toBe(false);
      expect(isInstanceOfError(crossCustom, CustomError)).toBe(false);
      expect(isInstanceOfError('not an error', Error)).toBe(false);
      expect(isInstanceOfError(weirdCrossError, TypeError)).toBe(false);
    });
  });
});
