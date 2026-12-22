import * as matchers from '../matchers';

const jestExpect = (globalThis as { expect?: { extend: (matchers: Record<string, any>) => void } }).expect;

if (jestExpect !== undefined) {
  jestExpect.extend(matchers);
} else {
  throw new Error(
    "Unable to find Jest's global expect. " +
      'Please check you have added jest-extended correctly to your jest configuration. ' +
      'If you are running Jest with injectGlobals: false, use jest-extended/jest-globals instead. ' +
      'See https://jest-extended.jestcommunity.dev/docs/getting-started/setup for help.',
  );
}
