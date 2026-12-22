import type { MatcherContext } from 'src/utils';

/**
 * Use `.toReject` when checking if a promise rejects.
 */
export async function toReject(this: MatcherContext, actual: Promise<unknown>) {
  const { matcherHint, printReceived } = this.utils;

  const { pass, value } = await actual.then(
    (value: unknown) => ({ pass: false, value }),
    (value: unknown) => ({ pass: true, value }),
  );

  return {
    pass,
    message: () =>
      pass
        ? matcherHint('.not.toReject', 'received', '') +
          '\n\nExpected promise to resolve, however it rejected with:\n' +
          `  ${printReceived(value)}\n`
        : matcherHint('.toReject', 'received', '') +
          '\n\nExpected promise to reject, however it resolved with:\n' +
          `  ${printReceived(value)}\n`,
  };
}
