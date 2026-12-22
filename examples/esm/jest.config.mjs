export default {
  rootDir: '../..',
  injectGlobals: false,
  moduleFileExtensions: ['mjs', 'js'],
  setupFilesAfterEnv: ['<rootDir>/jest-globals.js'],
  testMatch: ['**/examples/esm/*.test.mjs'],
  transform: {},
};
