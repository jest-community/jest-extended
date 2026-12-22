export interface MatcherHintOptions {
  secondArgument?: string;
}

export interface MatcherUtils {
  EXPECTED_COLOR: (str: string) => string;
  INVERTED_COLOR: (str: string) => string;
  RECEIVED_COLOR: (str: string) => string;
  iterableEquality: (...args: any[]) => boolean | undefined;
  matcherHint: (matcherName: string, received?: string, expected?: string, options?: MatcherHintOptions) => string;
  printExpected: (value: unknown) => string;
  printReceived: (object: unknown) => string;
  printWithType: (name: string, value: unknown, print: (value: unknown) => string) => string;
}

export interface MatcherContext {
  readonly customTesters?: any[];
  readonly expand?: boolean;
  readonly isNot?: boolean;
  readonly promise?: string;
  equals: (a: unknown, b: unknown, customTesters?: any[]) => boolean;
  utils: MatcherUtils;
}

export type NonStringIterable<E = unknown> = Iterable<E> & object;

export const toArray = (value: unknown): readonly unknown[] | undefined => {
  if (Array.isArray(value)) {
    return value;
  }
  if (
    value != null &&
    typeof value !== 'string' &&
    !isBoxedString(value) &&
    typeof (value as Iterable<unknown>)[Symbol.iterator] === 'function'
  ) {
    return Array.from(value as Iterable<unknown>);
  }
  return undefined;
};

export const contains = (equals: (a: unknown, b: unknown) => boolean, list: readonly unknown[], value: unknown) => {
  return list.findIndex(item => equals(item, value)) > -1;
};

/**
 * Checks for a Date by its internal slot rather than `instanceof`, so Dates created in another realm
 * (for example `fs.Stats` times, which Node creates outside Jest's test sandbox) are recognised too.
 */
export const isDate = (value: unknown): value is Date => {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  try {
    Date.prototype.getTime.call(value);
    return true;
  } catch {
    return false;
  }
};

export const isBoxedString = (value: unknown): boolean => {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  try {
    String.prototype.valueOf.call(value);
    return true;
  } catch {
    return false;
  }
};

export const isBoxedBoolean = (value: unknown): boolean => {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  try {
    Boolean.prototype.valueOf.call(value);
    return true;
  } catch {
    return false;
  }
};

const getRegExpSource = Object.getOwnPropertyDescriptor(RegExp.prototype, 'source')!.get!;

export const isRegExp = (value: unknown): value is RegExp => {
  if (typeof value !== 'object' || value === null || value === RegExp.prototype) {
    return false;
  }
  try {
    getRegExpSource.call(value);
    return true;
  } catch {
    return false;
  }
};

export const isError = (value: unknown): value is Error =>
  value instanceof Error || Object.prototype.toString.call(value) === '[object Error]';

const BUILTIN_ERROR_CONSTRUCTORS = new Set<unknown>([
  Error,
  EvalError,
  RangeError,
  ReferenceError,
  SyntaxError,
  TypeError,
  URIError,
  AggregateError,
]);

export type ErrorConstructorLike =
  (new (...args: any[]) => any) | (abstract new (...args: any[]) => any) | ((...args: any[]) => any);

export const isInstanceOfError = (thrown: unknown, expected: ErrorConstructorLike): boolean => {
  if (thrown instanceof expected) {
    return true;
  }
  if (!isError(thrown) || !BUILTIN_ERROR_CONSTRUCTORS.has(expected)) {
    return false;
  }
  if (expected === Error) {
    return true;
  }
  let proto = Object.getPrototypeOf(thrown);
  while (proto !== null) {
    if (proto.constructor?.name === expected.name) {
      return true;
    }
    proto = Object.getPrototypeOf(proto);
  }
  return false;
};

export const determinePropertyMessage = (actual: any, property: any, message = 'Not Accessible') => {
  return actual != null && Object.hasOwn(actual, property) ? actual[property] : message;
};

export interface AsymmetricMatcher {
  asymmetricMatch: (other: unknown) => boolean;
}

export const isAsymmetricMatcher = (value: unknown): value is AsymmetricMatcher => {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as { asymmetricMatch?: unknown }).asymmetricMatch === 'function'
  );
};

export interface JestMockResult {
  type: 'return' | 'throw' | 'incomplete';
  value: unknown;
}

export interface JestMockOrSpy {
  _isMockFunction?: boolean;
  mock: {
    calls: unknown[][];
    invocationCallOrder: number[];
    results: JestMockResult[];
  };
}

export const isJestMockOrSpy = (value: unknown): value is JestMockOrSpy => {
  return !!(
    value &&
    (value as { _isMockFunction?: unknown })._isMockFunction === true &&
    typeof (value as { mock?: unknown }).mock === 'object'
  );
};

export const isObject = (value: unknown): value is Record<PropertyKey, unknown> =>
  Object.prototype.toString.call(value) === '[object Object]';

export const testMessage = (pattern: RegExp, message: string) => {
  const stateful = pattern.global || pattern.sticky;
  if (!stateful || Object.getOwnPropertyDescriptor(pattern, 'lastIndex')?.writable === false) {
    return pattern.test(message);
  }

  // Each message is independent, even when the caller reuses a stateful pattern.
  const { lastIndex } = pattern;
  pattern.lastIndex = 0;
  try {
    return pattern.test(message);
  } finally {
    pattern.lastIndex = lastIndex;
  }
};

export const containsEntry = (
  equals: (a: unknown, b: unknown) => boolean,
  obj: any,
  [key, value]: readonly [any, any],
) => obj != null && Object.hasOwn(obj, key) && equals(obj[key], value);

const NEGATIVE_ZERO = Symbol('negativeZero');

// Set and Map treat signed zeros as one key, while SameValue equality distinguishes them.
export const toSameValueKey = (value: unknown) => (Object.is(value, -0) ? NEGATIVE_ZERO : value);

export const areAllPrimitives = (values: readonly unknown[]) =>
  values.every(v => v === null || (typeof v !== 'object' && typeof v !== 'function'));
