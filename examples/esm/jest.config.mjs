export default {
  rootDir: '../..',
  injectGlobals: false,
  setupFilesAfterEnv: ['<rootDir>/jest-globals.js'],
  testMatch: ['**/examples/esm/*.test.mjs'],
  transform: {},
};
