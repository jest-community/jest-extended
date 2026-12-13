import { expect, jest } from '@jest/globals';
import matchers from '../../../types/index.js';

expect.extend(matchers);
expect([1]).toIncludeSameMembers([1]);
expect(jest.fn()).toHaveBeenCalledBefore(jest.fn());
expect(jest.fn()).toHaveBeenCalledAfter(jest.fn());
void expect(Promise.resolve('value')).resolves.not.toBeEmpty();
expect.not.toBeString();

// @ts-expect-error Jest only exposes anything() as a positive asymmetric matcher.
expect.not.anything();
// @ts-expect-error The imported expect does not declare unknown matcher names.
expect.toBeStrng();
