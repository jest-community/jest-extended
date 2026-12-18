import * as matchers from 'src/matchers';

describe('src/all', () => {
  const originalExpect = (globalThis as { expect?: unknown }).expect;

  afterEach(() => {
    (globalThis as { expect?: unknown }).expect = originalExpect;
  });

  test('extends global expect with all matchers', () => {
    const extend = jest.fn();
    (globalThis as { expect?: unknown }).expect = { extend };

    try {
      jest.isolateModules(() => {
        jest.requireActual('src/all');
      });
    } finally {
      (globalThis as { expect?: unknown }).expect = originalExpect;
    }

    expect(extend).toHaveBeenCalledTimes(1);
    expect(Object.keys(extend.mock.calls[0][0])).toEqual(Object.keys(matchers));
  });

  test('throws a helpful error when global expect is undefined', () => {
    (globalThis as { expect?: unknown }).expect = undefined;

    let caughtError: unknown;
    try {
      jest.isolateModules(() => {
        jest.requireActual('src/all');
      });
    } catch (error) {
      caughtError = error;
    } finally {
      (globalThis as { expect?: unknown }).expect = originalExpect;
    }

    expect(caughtError).toBeInstanceOf(Error);
    expect((caughtError as Error).message).toContain('jest-extended/jest-globals');
  });
});
