import * as matchers from 'src/matchers';

describe('src/jest-globals', () => {
  test('extends expect from @jest/globals with all matchers', () => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { expect: jestGlobalsExpect } = require('@jest/globals') as { expect: typeof expect };
    const extendSpy = jest.spyOn(jestGlobalsExpect, 'extend');

    try {
      jest.isolateModules(() => {
        jest.requireActual('src/jest-globals');
      });

      expect(extendSpy).toHaveBeenCalledTimes(1);
      expect(Object.keys(extendSpy.mock.calls[0]?.[0] ?? {})).toEqual(Object.keys(matchers));
    } finally {
      extendSpy.mockRestore();
    }
  });
});
