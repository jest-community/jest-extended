import { expect as jestExpect, jest } from '@jest/globals';
import matchers from '../../../types/index.js';
import type { Jest27Expect } from '../../../types/index.js';

jestExpect.extend(matchers);
const expect = jestExpect as Jest27Expect<typeof jestExpect>;

expect([1]).toIncludeSameMembers([1]);
expect(jest.fn()).toHaveBeenCalledBefore(jest.fn());
void expect(Promise.resolve('value')).resolves.not.toBeEmpty();
expect.not.toBeString();

// @ts-expect-error Jest only exposes anything() as a positive asymmetric matcher.
expect.not.anything();
