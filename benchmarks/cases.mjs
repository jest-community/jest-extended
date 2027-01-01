function makeObj(n) {
  const obj = {};
  for (let i = 0; i < n; i++) obj[`k${i}`] = `v${i}`;
  return obj;
}

function makeArr(n) {
  return Array.from({ length: n }, (_, i) => `v${i}`);
}

function makeNumArr(n) {
  return Array.from({ length: n }, (_, i) => i);
}

function makeObjArr(n) {
  return Array.from({ length: n }, (_, i) => ({ a: i, b: `v${i}` }));
}

function makePartialArr(n) {
  return Array.from({ length: n }, (_, i) => ({ a: i }));
}

function makeMock(n, offset = 0) {
  const calls = Array.from({ length: n }, (_, i) => [i]);
  const invocationCallOrder = Array.from({ length: n }, (_, i) => i * 2 + 1 + offset);
  const results = Array.from({ length: n }, (_, i) =>
    i === n - 1 ? { type: 'throw', value: new TypeError('boom') } : { type: 'return', value: i },
  );
  const fn = () => {};
  fn._isMockFunction = true;
  fn.mock = { calls, invocationCallOrder, results };
  return fn;
}

export const SMALL_SIZE = 10;
export const SMALL_EXPECTED = 5;
export const LARGE_SIZE = 500;
export const LARGE_EXPECTED = 500;

export function buildCases(matchers, ctx) {
  const objS = makeObj(SMALL_SIZE);
  const objL = makeObj(LARGE_SIZE);
  const arrS = makeArr(SMALL_SIZE);
  const arrL = makeArr(LARGE_SIZE);
  const numArrS = makeNumArr(SMALL_SIZE);
  const numArrL = makeNumArr(LARGE_SIZE);
  const missArrS = Array.from({ length: SMALL_EXPECTED }, (_, i) => `miss${i}`);
  const missArrL = Array.from({ length: LARGE_EXPECTED }, (_, i) => `miss${i}`);
  const objArrS = makeObjArr(SMALL_SIZE);
  const objArrL = makeObjArr(LARGE_SIZE);
  const objArrCopyS = makeObjArr(SMALL_SIZE);
  const objArrCopyL = makeObjArr(LARGE_SIZE);
  const objOfObjsS = Object.fromEntries(objArrS.map((v, i) => [`k${i}`, v]));
  const objOfObjsL = Object.fromEntries(objArrL.map((v, i) => [`k${i}`, v]));
  const partialArrS = makePartialArr(SMALL_SIZE);
  const partialArrL = makePartialArr(LARGE_SIZE);

  const keysS = Object.keys(objS);
  const keysL = Object.keys(objL);
  const missKeysS = Array.from({ length: SMALL_EXPECTED }, (_, i) => `miss${i}`);
  const missKeysL = Array.from({ length: LARGE_EXPECTED }, (_, i) => `miss${i}`);
  const valsS = Object.values(objS);
  const valsL = Object.values(objL);
  const revValsS = [...valsS].reverse();
  const revValsL = [...valsL].reverse();
  const revArrS = [...arrS].reverse();
  const revArrL = [...arrL].reverse();
  const revPartialS = [...partialArrS].reverse();
  const revPartialL = [...partialArrL].reverse();
  const entriesS = Object.entries(objS);
  const entriesL = Object.entries(objL);
  const missEntriesS = Array.from({ length: SMALL_EXPECTED }, (_, i) => [`miss${i}`, `v${i}`]);
  const missEntriesL = Array.from({ length: LARGE_EXPECTED }, (_, i) => [`miss${i}`, `v${i}`]);

  const strS = 'hello world '.repeat(2);
  const strL = 'hello world '.repeat(200);
  const strUpperS = strS.toUpperCase();
  const strUpperL = strL.toUpperCase();
  const strSpacedS = strS.replace(/ /g, '  ');
  const strSpacedL = strL.replace(/ /g, '  ');
  const jsonS = JSON.stringify(objS);
  const jsonL = JSON.stringify(objL);

  const mock1S = makeMock(SMALL_SIZE, 0);
  const mock2S = makeMock(SMALL_SIZE, 1);
  const mock1L = makeMock(LARGE_SIZE, 0);
  const mock2L = makeMock(LARGE_SIZE, 1);
  const mockOnce = makeMock(1, 0);

  const d1 = new Date('2025-01-01T00:00:00Z');
  const d2 = new Date('2025-06-01T00:00:00Z');
  const d3 = new Date('2026-01-01T00:00:00Z');
  const sym = Symbol('x');
  const frozen = Object.freeze({ a: 1 });
  const sealed = Object.seal({ a: 1 });
  let counter = 0;
  const inc = () => {
    counter += 1;
  };
  const getCounter = () => counter;
  const thrower = () => {
    throw new TypeError('boom');
  };

  return [
    {
      name: 'toContainAnyEntries',
      category: 'Object Entries',
      small: () => matchers.toContainAnyEntries.call(ctx, objS, missEntriesS),
      large: () => matchers.toContainAnyEntries.call(ctx, objL, missEntriesL),
    },
    {
      name: 'toContainEntry',
      category: 'Object Entries',
      small: () => matchers.toContainEntry.call(ctx, objS, ['k5', 'v5']),
      large: () => matchers.toContainEntry.call(ctx, objL, ['k499', 'v499']),
    },
    {
      name: 'toContainEntries',
      category: 'Object Entries',
      small: () => matchers.toContainEntries.call(ctx, objS, entriesS.slice(0, SMALL_EXPECTED)),
      large: () => matchers.toContainEntries.call(ctx, objL, entriesL),
    },
    {
      name: 'toContainAllEntries',
      category: 'Object Entries',
      small: () => matchers.toContainAllEntries.call(ctx, objS, entriesS),
      large: () => matchers.toContainAllEntries.call(ctx, objL, entriesL),
    },

    {
      name: 'toContainKey',
      category: 'Object Keys',
      small: () => matchers.toContainKey.call(ctx, objS, 'k5'),
      large: () => matchers.toContainKey.call(ctx, objL, 'k499'),
    },
    {
      name: 'toContainKeys',
      category: 'Object Keys',
      small: () => matchers.toContainKeys.call(ctx, objS, keysS.slice(0, SMALL_EXPECTED)),
      large: () => matchers.toContainKeys.call(ctx, objL, keysL),
    },
    {
      name: 'toContainAnyKeys',
      category: 'Object Keys',
      small: () => matchers.toContainAnyKeys.call(ctx, objS, missKeysS),
      large: () => matchers.toContainAnyKeys.call(ctx, objL, missKeysL),
    },
    {
      name: 'toContainAllKeys',
      category: 'Object Keys',
      small: () => matchers.toContainAllKeys.call(ctx, objS, keysS),
      large: () => matchers.toContainAllKeys.call(ctx, objL, keysL),
    },

    {
      name: 'toContainValue',
      category: 'Object Values',
      small: () => matchers.toContainValue.call(ctx, objS, 'miss'),
      large: () => matchers.toContainValue.call(ctx, objL, 'miss'),
    },
    {
      name: 'toContainValues',
      category: 'Object Values',
      small: () => matchers.toContainValues.call(ctx, objS, valsS.slice(0, SMALL_EXPECTED)),
      large: () => matchers.toContainValues.call(ctx, objL, valsL),
    },
    {
      name: 'toContainAnyValues',
      category: 'Object Values',
      small: () => matchers.toContainAnyValues.call(ctx, objS, missArrS),
      large: () => matchers.toContainAnyValues.call(ctx, objL, missArrL),
    },
    {
      name: 'toContainAllValues',
      category: 'Object Values',
      small: () => matchers.toContainAllValues.call(ctx, objS, revValsS),
      large: () => matchers.toContainAllValues.call(ctx, objL, revValsL),
    },
    {
      name: 'toContainAllValues (objects)',
      matcher: 'toContainAllValues',
      category: 'Object Values',
      small: () => matchers.toContainAllValues.call(ctx, objOfObjsS, objArrCopyS),
      large: () => matchers.toContainAllValues.call(ctx, objOfObjsL, objArrCopyL),
    },

    {
      name: 'toIncludeAnyMembers',
      category: 'Array / Iterable',
      small: () => matchers.toIncludeAnyMembers.call(ctx, arrS, missArrS),
      large: () => matchers.toIncludeAnyMembers.call(ctx, arrL, missArrL),
    },
    {
      name: 'toIncludeAllMembers',
      category: 'Array / Iterable',
      small: () => matchers.toIncludeAllMembers.call(ctx, arrS, arrS.slice(0, SMALL_EXPECTED)),
      large: () => matchers.toIncludeAllMembers.call(ctx, arrL, arrL),
    },
    {
      name: 'toIncludeSameMembers',
      category: 'Array / Iterable',
      small: () => matchers.toIncludeSameMembers.call(ctx, arrS, revArrS),
      large: () => matchers.toIncludeSameMembers.call(ctx, arrL, revArrL),
    },
    {
      name: 'toIncludeSameMembers (objects)',
      matcher: 'toIncludeSameMembers',
      category: 'Array / Iterable',
      small: () => matchers.toIncludeSameMembers.call(ctx, objArrS, objArrCopyS),
      large: () => matchers.toIncludeSameMembers.call(ctx, objArrL, objArrCopyL),
    },
    {
      name: 'toIncludeAllPartialMembers',
      category: 'Array / Iterable',
      small: () => matchers.toIncludeAllPartialMembers.call(ctx, objArrS, partialArrS.slice(0, SMALL_EXPECTED)),
      large: () => matchers.toIncludeAllPartialMembers.call(ctx, objArrL, partialArrL),
    },
    {
      name: 'toIncludeSamePartialMembers',
      category: 'Array / Iterable',
      small: () => matchers.toIncludeSamePartialMembers.call(ctx, objArrS, revPartialS),
      large: () => matchers.toIncludeSamePartialMembers.call(ctx, objArrL, revPartialL),
    },
    {
      name: 'toIncludeSamePartialMembers (in-order)',
      matcher: 'toIncludeSamePartialMembers',
      category: 'Array / Iterable',
      small: () => matchers.toIncludeSamePartialMembers.call(ctx, objArrS, partialArrS),
      large: () => matchers.toIncludeSamePartialMembers.call(ctx, objArrL, partialArrL),
    },
    {
      name: 'toPartiallyContain',
      category: 'Array / Iterable',
      small: () => matchers.toPartiallyContain.call(ctx, objArrS, { a: -1 }),
      large: () => matchers.toPartiallyContain.call(ctx, objArrL, { a: -1 }),
    },
    {
      name: 'toBeOneOf',
      category: 'Array / Iterable',
      small: () => matchers.toBeOneOf.call(ctx, 'miss', arrS),
      large: () => matchers.toBeOneOf.call(ctx, 'miss', arrL),
    },
    {
      name: 'toSatisfyAll',
      category: 'Array / Iterable',
      small: () => matchers.toSatisfyAll.call(ctx, arrS, x => typeof x === 'string'),
      large: () => matchers.toSatisfyAll.call(ctx, arrL, x => typeof x === 'string'),
    },
    {
      name: 'toSatisfyAny',
      category: 'Array / Iterable',
      small: () => matchers.toSatisfyAny.call(ctx, arrS, x => x === 'miss'),
      large: () => matchers.toSatisfyAny.call(ctx, arrL, x => x === 'miss'),
    },
    {
      name: 'toBeInRange',
      category: 'Array / Iterable',
      small: () => matchers.toBeInRange.call(ctx, numArrS, 0, SMALL_SIZE),
      large: () => matchers.toBeInRange.call(ctx, numArrL, 0, LARGE_SIZE),
    },
    {
      name: 'toBeArrayOfSize',
      category: 'Array / Iterable',
      small: () => matchers.toBeArrayOfSize.call(ctx, arrS, SMALL_SIZE),
      large: () => matchers.toBeArrayOfSize.call(ctx, arrL, LARGE_SIZE),
    },
    {
      name: 'toBeEmpty',
      category: 'Array / Iterable',
      small: () => matchers.toBeEmpty.call(ctx, arrS),
      large: () => matchers.toBeEmpty.call(ctx, arrL),
    },
    {
      name: 'toBeEmptyObject',
      category: 'Object Misc',
      small: () => matchers.toBeEmptyObject.call(ctx, objS),
      large: () => matchers.toBeEmptyObject.call(ctx, objL),
    },

    {
      name: 'toIncludeMultiple',
      category: 'Strings & JSON',
      small: () => matchers.toIncludeMultiple.call(ctx, strS, ['hello', 'world']),
      large: () => matchers.toIncludeMultiple.call(ctx, strL, ['hello', 'world', 'hello world']),
    },
    {
      name: 'toContainOneOf',
      category: 'Strings & JSON',
      small: () => matchers.toContainOneOf.call(ctx, strS, ['missing', 'world']),
      large: () => matchers.toContainOneOf.call(ctx, strL, ['missing', 'hello world']),
    },
    {
      name: 'toIncludeRepeated',
      category: 'Strings & JSON',
      small: () => matchers.toIncludeRepeated.call(ctx, strS, 'hello', 2),
      large: () => matchers.toIncludeRepeated.call(ctx, strL, 'hello', 200),
    },
    {
      name: 'toStartWith',
      category: 'Strings & JSON',
      small: () => matchers.toStartWith.call(ctx, strS, 'hello'),
      large: () => matchers.toStartWith.call(ctx, strL, 'hello'),
    },
    {
      name: 'toEndWith',
      category: 'Strings & JSON',
      small: () => matchers.toEndWith.call(ctx, strS, 'world '),
      large: () => matchers.toEndWith.call(ctx, strL, 'world '),
    },
    {
      name: 'toEqualCaseInsensitive',
      category: 'Strings & JSON',
      small: () => matchers.toEqualCaseInsensitive.call(ctx, strS, strUpperS),
      large: () => matchers.toEqualCaseInsensitive.call(ctx, strL, strUpperL),
    },
    {
      name: 'toEqualIgnoringWhitespace',
      category: 'Strings & JSON',
      small: () => matchers.toEqualIgnoringWhitespace.call(ctx, strS, strSpacedS),
      large: () => matchers.toEqualIgnoringWhitespace.call(ctx, strL, strSpacedL),
    },
    {
      name: 'jsonMatching',
      category: 'Strings & JSON',
      small: () => matchers.jsonMatching.call(ctx, jsonS, objS),
      large: () => matchers.jsonMatching.call(ctx, jsonL, objL),
    },

    {
      name: 'toHaveBeenCalledBefore',
      category: 'Mocks',
      small: () => matchers.toHaveBeenCalledBefore.call(ctx, mock1S, mock2S),
      large: () => matchers.toHaveBeenCalledBefore.call(ctx, mock1L, mock2L),
    },
    {
      name: 'toHaveBeenCalledAfter',
      category: 'Mocks',
      small: () => matchers.toHaveBeenCalledAfter.call(ctx, mock2S, mock1S),
      large: () => matchers.toHaveBeenCalledAfter.call(ctx, mock2L, mock1L),
    },
    {
      name: 'toHaveBeenCalledOnce',
      category: 'Mocks',
      small: () => matchers.toHaveBeenCalledOnce.call(ctx, mockOnce),
    },
    {
      name: 'toHaveBeenCalledExactlyOnceWith',
      category: 'Mocks',
      small: () => matchers.toHaveBeenCalledExactlyOnceWith.call(ctx, mockOnce, 0),
    },
    {
      name: 'toHaveBeenCalledTimesWith',
      category: 'Mocks',
      small: () => matchers.toHaveBeenCalledTimesWith.call(ctx, mock1S, 1, 0),
      large: () => matchers.toHaveBeenCalledTimesWith.call(ctx, mock1L, 1, 0),
    },
    {
      name: 'toHaveThrown',
      category: 'Mocks',
      small: () => matchers.toHaveThrown.call(ctx, mock1S, 'boom'),
      large: () => matchers.toHaveThrown.call(ctx, mock1L, 'boom'),
    },

    { name: 'pass', category: 'Scalar / Type / Misc', small: () => matchers.pass.call(ctx, 'ok') },
    { name: 'fail', category: 'Scalar / Type / Misc', small: () => matchers.fail.call(ctx, 'err') },
    { name: 'toBeArray', category: 'Scalar / Type / Misc', small: () => matchers.toBeArray.call(ctx, arrS) },
    { name: 'toBeBigInt', category: 'Scalar / Type / Misc', small: () => matchers.toBeBigInt.call(ctx, BigInt(1)) },
    { name: 'toBeBoolean', category: 'Scalar / Type / Misc', small: () => matchers.toBeBoolean.call(ctx, true) },
    {
      name: 'toBeDateString',
      category: 'Scalar / Type / Misc',
      small: () => matchers.toBeDateString.call(ctx, '2025-06-01T00:00:00Z'),
    },
    { name: 'toBeValidDate', category: 'Scalar / Type / Misc', small: () => matchers.toBeValidDate.call(ctx, d2) },
    { name: 'toBeAfter', category: 'Scalar / Type / Misc', small: () => matchers.toBeAfter.call(ctx, d2, d1) },
    {
      name: 'toBeAfterOrEqualTo',
      category: 'Scalar / Type / Misc',
      small: () => matchers.toBeAfterOrEqualTo.call(ctx, d2, d1),
    },
    { name: 'toBeBefore', category: 'Scalar / Type / Misc', small: () => matchers.toBeBefore.call(ctx, d1, d2) },
    {
      name: 'toBeBeforeOrEqualTo',
      category: 'Scalar / Type / Misc',
      small: () => matchers.toBeBeforeOrEqualTo.call(ctx, d1, d2),
    },
    {
      name: 'toBeBetween',
      category: 'Scalar / Type / Misc',
      small: () => matchers.toBeBetween.call(ctx, d2, d1, d3),
    },
    { name: 'toBeEven', category: 'Scalar / Type / Misc', small: () => matchers.toBeEven.call(ctx, 42) },
    { name: 'toBeOdd', category: 'Scalar / Type / Misc', small: () => matchers.toBeOdd.call(ctx, 41) },
    { name: 'toBeFalse', category: 'Scalar / Type / Misc', small: () => matchers.toBeFalse.call(ctx, false) },
    { name: 'toBeTrue', category: 'Scalar / Type / Misc', small: () => matchers.toBeTrue.call(ctx, true) },
    { name: 'toBeFinite', category: 'Scalar / Type / Misc', small: () => matchers.toBeFinite.call(ctx, 42) },
    { name: 'toBeInteger', category: 'Scalar / Type / Misc', small: () => matchers.toBeInteger.call(ctx, 42) },
    { name: 'toBeNegative', category: 'Scalar / Type / Misc', small: () => matchers.toBeNegative.call(ctx, -5) },
    { name: 'toBePositive', category: 'Scalar / Type / Misc', small: () => matchers.toBePositive.call(ctx, 5) },
    { name: 'toBeNumber', category: 'Scalar / Type / Misc', small: () => matchers.toBeNumber.call(ctx, 42) },
    { name: 'toBeWithin', category: 'Scalar / Type / Misc', small: () => matchers.toBeWithin.call(ctx, 5, 1, 10) },
    { name: 'toBeNil', category: 'Scalar / Type / Misc', small: () => matchers.toBeNil.call(ctx, null) },
    { name: 'toBeObject', category: 'Scalar / Type / Misc', small: () => matchers.toBeObject.call(ctx, objS) },
    { name: 'toBeExtensible', category: 'Scalar / Type / Misc', small: () => matchers.toBeExtensible.call(ctx, objS) },
    { name: 'toBeFrozen', category: 'Scalar / Type / Misc', small: () => matchers.toBeFrozen.call(ctx, frozen) },
    { name: 'toBeSealed', category: 'Scalar / Type / Misc', small: () => matchers.toBeSealed.call(ctx, sealed) },
    { name: 'toBeFunction', category: 'Scalar / Type / Misc', small: () => matchers.toBeFunction.call(ctx, inc) },
    { name: 'toBeString', category: 'Scalar / Type / Misc', small: () => matchers.toBeString.call(ctx, 'abc') },
    { name: 'toBeSymbol', category: 'Scalar / Type / Misc', small: () => matchers.toBeSymbol.call(ctx, sym) },
    {
      name: 'toSatisfy',
      category: 'Scalar / Type / Misc',
      small: () => matchers.toSatisfy.call(ctx, 42, x => x > 0),
    },
    { name: 'toChange', category: 'Scalar / Type / Misc', small: () => matchers.toChange.call(ctx, inc, getCounter) },
    {
      name: 'toChangeBy',
      category: 'Scalar / Type / Misc',
      small: () => matchers.toChangeBy.call(ctx, inc, getCounter, 1),
    },
    {
      name: 'toChangeTo',
      category: 'Scalar / Type / Misc',
      small: () => {
        counter = 0;
        return matchers.toChangeTo.call(ctx, inc, getCounter, 1);
      },
    },
    {
      name: 'toThrowWithMessage',
      category: 'Scalar / Type / Misc',
      small: () => matchers.toThrowWithMessage.call(ctx, thrower, TypeError, 'boom'),
    },
    {
      name: 'toThrowSatisfying',
      category: 'Scalar / Type / Misc',
      small: () =>
        matchers.toThrowSatisfying.call(ctx, thrower, err => err instanceof TypeError && err.message === 'boom'),
    },
    {
      name: 'toResolve',
      category: 'Promises',
      async: true,
      small: () => matchers.toResolve.call(ctx, Promise.resolve(1)),
    },
    {
      name: 'toReject',
      category: 'Promises',
      async: true,
      small: () => matchers.toReject.call(ctx, Promise.reject(new Error('x'))),
    },
  ];
}

export function checkCoverage(matchers, cases) {
  const exported = Object.keys(matchers);
  const covered = new Set(cases.map(c => c.matcher ?? c.name));
  const missing = exported.filter(name => !covered.has(name));
  const extra = [...covered].filter(name => !Object.prototype.hasOwnProperty.call(matchers, name));
  return { total: exported.length, missing, extra };
}
