import * as matchers from '../matchers';

// Avoid importing @jest/globals types into dist, which conflicts with @types/jest@28's ImportMeta.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { expect } = require('@jest/globals') as {
  expect: { extend: (matchers: Record<string, any>) => void };
};

expect.extend(matchers);
