import type { AsymmetricMatchers as ExpectAsymmetricMatchers, Matchers as ExpectMatchers } from 'expect';
import { describe, expect as expectType, test } from 'tstyche';
import type { CustomMatchers } from '../../types/matchers';

type CustomMatcherName = keyof CustomMatchers<void, never>;

describe('no-shadowing against built-in Jest matchers', () => {
  test('does not shadow any built-in global jest.Matchers', () => {
    expectType<[CustomMatcherName & keyof jest.Matchers<void>]>().type.toBe<[never]>();
  });

  test('does not shadow any built-in expect Matchers', () => {
    expectType<[CustomMatcherName & keyof ExpectMatchers<void>]>().type.toBe<[never]>();
  });

  test('does not shadow any built-in asymmetric matchers', () => {
    expectType<[CustomMatcherName & keyof jest.InverseAsymmetricMatchers]>().type.toBe<[never]>();
    expectType<[CustomMatcherName & keyof ExpectAsymmetricMatchers]>().type.toBe<[never]>();
  });
});
