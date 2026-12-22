import type { AsymmetricMatchers as ExpectAsymmetricMatchers, Matchers as ExpectMatchers } from 'expect';
import { describe, expect as expectType, test } from 'tstyche';
import type * as runtimeMatchers from '../../src/matchers';
import type {} from '../../types/index';
import type { CustomMatchers } from '../../types/matchers';

type RuntimeMatcherName = keyof typeof runtimeMatchers;

describe('matcher exhaustiveness', () => {
  test('types/matchers.d.ts declares the exact set of matchers exported by src/matchers/index.ts', () => {
    expectType<keyof CustomMatchers<void, never>>().type.toBe<RuntimeMatcherName>();
  });

  test('types/index.d.ts declares every runtime matcher on global jest.Matchers and InverseAsymmetricMatchers', () => {
    expectType<RuntimeMatcherName>().type.toBeAssignableTo<keyof jest.Matchers<void>>();
    expectType<RuntimeMatcherName>().type.toBeAssignableTo<keyof jest.InverseAsymmetricMatchers>();
  });

  test('types/index.d.ts declares every runtime matcher on module expect Matchers and AsymmetricMatchers', () => {
    expectType<RuntimeMatcherName>().type.toBeAssignableTo<keyof ExpectMatchers<void>>();
    expectType<RuntimeMatcherName>().type.toBeAssignableTo<keyof ExpectAsymmetricMatchers>();
  });
});
