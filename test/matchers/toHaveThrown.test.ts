import { runInNewContext } from 'vm';
import * as matcher from 'src/matchers/toHaveThrown';

expect.extend(matcher);

class CustomError extends Error {
  code?: string;

  constructor(message: string, code?: string) {
    super(message);
    this.name = 'CustomError';
    this.code = code;
  }
}

const invokeSafely = (fn: () => unknown) => {
  try {
    fn();
  } catch {
    // Expected throw recorded on mock
  }
};

describe('.toHaveThrown', () => {
  test('passes when mock threw an error', () => {
    const mock = jest.fn(() => {
      throw new Error('boom');
    });
    invokeSafely(mock);
    expect(mock).toHaveThrown();
  });

  test('passes when spy threw an error', () => {
    const obj = {
      fail() {
        throw new TypeError('bad input');
      },
    };
    const spy = jest.spyOn(obj, 'fail');
    invokeSafely(() => obj.fail());
    expect(spy).toHaveThrown();
    expect(spy).toHaveThrown(TypeError);
  });

  test('passes when mock threw on one of multiple calls', () => {
    const mock = jest
      .fn()
      .mockReturnValueOnce('ok')
      .mockImplementationOnce(() => {
        throw new RangeError('out of bounds');
      })
      .mockReturnValueOnce('recovered');

    mock();
    invokeSafely(mock);
    mock();

    expect(mock).toHaveThrown();
    expect(mock).toHaveThrown(RangeError);
  });

  test('passes when mock threw non-Error values including undefined', () => {
    const mockUndefined = jest.fn(() => {
      throw undefined;
    });
    invokeSafely(mockUndefined);
    expect(mockUndefined).toHaveThrown();

    const mockNull = jest.fn(() => {
      throw null;
    });
    invokeSafely(mockNull);
    expect(mockNull).toHaveThrown();
    expect(mockNull).toHaveThrown(null);
    expect(mockNull).toHaveThrown('null');
  });

  test('passes when matching by Error constructor', () => {
    const mock = jest.fn(() => {
      throw new CustomError('custom failure');
    });
    invokeSafely(mock);

    expect(mock).toHaveThrown(CustomError);
    expect(mock).toHaveThrown(Error);
  });

  test('passes when matching a cross-realm Error by constructor, instance, or RegExp', () => {
    const mock = jest.fn(() => {
      throw runInNewContext("new TypeError('cross-realm failure')");
    });
    invokeSafely(mock);

    expect(mock).toHaveThrown(TypeError);
    expect(mock).toHaveThrown(Error);
    expect(mock).toHaveThrown(new TypeError('cross-realm failure'));
    expect(mock).toHaveThrown(new Error('cross-realm failure'));
    expect(mock).toHaveThrown(runInNewContext('/cross-realm/'));
    expect(mock).not.toHaveThrown(RangeError);
  });

  test('passes when matching by string substring', () => {
    const errorMock = jest.fn(() => {
      throw new Error('something went wrong');
    });
    invokeSafely(errorMock);
    expect(errorMock).toHaveThrown('went wrong');

    const stringMock = jest.fn(() => {
      throw 'raw string error';
    });
    invokeSafely(stringMock);
    expect(stringMock).toHaveThrown('string');
  });

  test('passes when matching by RegExp', () => {
    const mock = jest.fn(() => {
      throw new Error('error code 404');
    });
    invokeSafely(mock);
    expect(mock).toHaveThrown(/code \d+/);
  });

  test.each([/boom/g, /boom/y])('can reuse %s without changing its lastIndex', pattern => {
    const mock = jest.fn(() => {
      throw new Error('boom');
    });
    invokeSafely(mock);

    expect(mock).toHaveThrown(pattern);
    expect(mock).toHaveThrown(pattern);
    expect(pattern.lastIndex).toBe(0);
  });

  test('restores lastIndex when a custom exec throws', () => {
    const mock = jest.fn(() => {
      throw new Error('boom');
    });
    invokeSafely(mock);
    const pattern = /boom/g;
    pattern.lastIndex = 2;
    pattern.exec = () => {
      pattern.lastIndex = 4;
      throw new Error('pattern failed');
    };

    expect(() => expect(mock).toHaveThrown(pattern)).toThrow('pattern failed');
    expect(pattern.lastIndex).toBe(2);
  });

  test('passes when matching by Error instance with and without cause', () => {
    const mock = jest.fn(() => {
      throw new TypeError('invalid');
    });
    invokeSafely(mock);
    expect(mock).toHaveThrown(new TypeError('invalid'));
    expect(mock).toHaveThrown(new Error('invalid'));

    const mockWithCause = jest.fn(() => {
      throw new Error('outer', { cause: 'inner' });
    });
    invokeSafely(mockWithCause);
    expect(mockWithCause).toHaveThrown(new Error('outer'));
    expect(mockWithCause).toHaveThrown(new Error('outer', { cause: 'inner' }));
  });

  test('passes when matching by asymmetric matcher or plain value', () => {
    const mock = jest.fn(() => {
      throw new CustomError('missing file', 'ENOENT');
    });
    invokeSafely(mock);
    expect(mock).toHaveThrown(expect.any(CustomError));
    expect(mock).toHaveThrown(expect.objectContaining({ code: 'ENOENT' }));

    const objectMock = jest.fn(() => {
      throw { status: 500 };
    });
    invokeSafely(objectMock);
    expect(objectMock).toHaveThrown({ status: 500 });
  });

  test('works as an asymmetric matcher', () => {
    const mock = jest.fn(() => {
      throw new TypeError('oops');
    });
    invokeSafely(mock);
    expect([mock]).toEqual([expect.toHaveThrown()]);
    expect([mock]).toEqual([expect.toHaveThrown(TypeError)]);
  });

  test('fails when mock was never called', () => {
    const mock = jest.fn();
    expect(() => expect(mock).toHaveThrown()).toThrowErrorMatchingSnapshot();
  });

  test('fails when mock returned without throwing', () => {
    const mock = jest.fn(() => 'ok');
    mock();
    expect(() => expect(mock).toHaveThrown()).toThrowErrorMatchingSnapshot();
  });

  test('fails when mock did not throw with expected argument', () => {
    const mock = jest.fn(() => 'ok');
    mock();
    expect(() => expect(mock).toHaveThrown(TypeError)).toThrowErrorMatchingSnapshot();
  });

  test('fails when mock threw a non-matching error', () => {
    const mock = jest.fn(() => {
      throw new Error('wrong message');
    });
    invokeSafely(mock);
    expect(() => expect(mock).toHaveThrown(TypeError)).toThrowErrorMatchingSnapshot();
    expect(() => expect(mock).toHaveThrown('expected message')).toThrowErrorMatchingSnapshot();
    expect(() => expect(mock).toHaveThrown(/expected/)).toThrowErrorMatchingSnapshot();
    expect(() => expect(mock).toHaveThrown(new TypeError('wrong message'))).toThrowErrorMatchingSnapshot();
    expect(() =>
      expect(mock).toHaveThrown(new Error('wrong message', { cause: 'root' })),
    ).toThrowErrorMatchingSnapshot();
  });

  test('fails when given value is not a jest spy or mock', () => {
    const fn = () => {};
    expect(() => expect(fn).toHaveThrown()).toThrowErrorMatchingSnapshot();
    expect(() => expect(fn).toHaveThrown(Error)).toThrowErrorMatchingSnapshot();
  });
});

describe('.not.toHaveThrown', () => {
  test('passes when mock was never called', () => {
    const mock = jest.fn();
    expect(mock).not.toHaveThrown();
    expect(mock).not.toHaveThrown(Error);
  });

  test('passes when mock returned without throwing', () => {
    const mock = jest.fn(() => 42);
    mock();
    expect(mock).not.toHaveThrown();
    expect(mock).not.toHaveThrown(Error);
  });

  test('passes when mock threw a different error than expected', () => {
    const mock = jest.fn(() => {
      throw new RangeError('bad range');
    });
    invokeSafely(mock);
    expect(mock).not.toHaveThrown(TypeError);
    expect(mock).not.toHaveThrown('other message');
    expect(mock).not.toHaveThrown(/other/);
  });

  test('fails when mock threw once', () => {
    const mock = jest.fn(() => {
      throw new Error('boom');
    });
    invokeSafely(mock);
    expect(() => expect(mock).not.toHaveThrown()).toThrowErrorMatchingSnapshot();
  });

  test('fails when mock threw multiple times', () => {
    const mock = jest
      .fn()
      .mockImplementationOnce(() => {
        throw new Error('first');
      })
      .mockImplementationOnce(() => {
        throw new TypeError('second');
      });
    invokeSafely(mock);
    invokeSafely(mock);
    expect(() => expect(mock).not.toHaveThrown()).toThrowErrorMatchingSnapshot();
  });

  test('fails when mock threw a matching error', () => {
    const mock = jest.fn(() => {
      throw new TypeError('bad input');
    });
    invokeSafely(mock);
    expect(() => expect(mock).not.toHaveThrown(TypeError)).toThrowErrorMatchingSnapshot();
  });
});
