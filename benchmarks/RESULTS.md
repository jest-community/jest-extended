# Matcher Benchmark Results

Generated on Node.js `v26.15.1` (`linux-x64`) — 76/76 matchers (79 cases), median of 5 rounds (Small: `N=10, M=5`, Large: `N=500, M=500`).

## Top Optimization Candidates

Matchers with `Large >= 0.5 ms` or `Large / Small >= 100×`:

| Matcher | Category | Small | Large | Large / Small |
| --- | --- | ---: | ---: | ---: |
| `toIncludeSamePartialMembers` | Array / Iterable | 6.46 µs | 9.227 ms | 1429× |
| `toIncludeAllPartialMembers` | Array / Iterable | 8.09 µs | 9.140 ms | 1129× |
| `toContainAllValues (objects)` | Object Values | 38.91 µs | 851.31 µs | 22× |
| `toIncludeSameMembers (objects)` | Array / Iterable | 8.38 µs | 520.30 µs | 62× |
| `toIncludeSamePartialMembers (in-order)` | Array / Iterable | 2.43 µs | 342.53 µs | 141× |

## Collection, Object, String & Mock Matchers

| Matcher | Category | Small | Large | Large / Small |
| --- | --- | ---: | ---: | ---: |
| `toIncludeSamePartialMembers` | Array / Iterable | 6.46 µs | 9.227 ms | 1429× |
| `toIncludeAllPartialMembers` | Array / Iterable | 8.09 µs | 9.140 ms | 1129× |
| `toContainAllValues (objects)` | Object Values | 38.91 µs | 851.31 µs | 22× |
| `toIncludeSameMembers (objects)` | Array / Iterable | 8.38 µs | 520.30 µs | 62× |
| `toIncludeSamePartialMembers (in-order)` | Array / Iterable | 2.43 µs | 342.53 µs | 141× |
| `toHaveBeenCalledTimesWith` | Mocks | 6.84 µs | 322.31 µs | 47× |
| `jsonMatching` | Strings & JSON | 2.63 µs | 160.72 µs | 61× |
| `toContainAllValues` | Object Values | 2.59 µs | 74.98 µs | 29× |
| `toPartiallyContain` | Array / Iterable | 2.06 µs | 73.80 µs | 36× |
| `toContainValue` | Object Values | 2.31 µs | 72.40 µs | 31× |
| `toContainAnyValues` | Object Values | 1.27 µs | 68.48 µs | 54× |
| `toContainValues` | Object Values | 1.48 µs | 68.38 µs | 46× |
| `toContainAllEntries` | Object Entries | 2.29 µs | 57.14 µs | 25× |
| `toContainEntries` | Object Entries | 3.21 µs | 49.98 µs | 16× |
| `toBeOneOf` | Array / Iterable | 3.83 µs | 42.20 µs | 11× |
| `toIncludeSameMembers` | Array / Iterable | 2.66 µs | 36.35 µs | 14× |
| `toIncludeAllMembers` | Array / Iterable | 1.78 µs | 24.33 µs | 14× |
| `toIncludeAnyMembers` | Array / Iterable | 0.86 µs | 23.97 µs | 28× |
| `toContainAllKeys` | Object Keys | 0.67 µs | 23.74 µs | 35× |
| `toEqualIgnoringWhitespace` | Strings & JSON | 0.65 µs | 15.02 µs | 23× |
| `toContainAnyEntries` | Object Entries | 1.70 µs | 13.84 µs | 8× |
| `toContainAnyKeys` | Object Keys | 0.34 µs | 12.18 µs | 36× |
| `toBeEmptyObject` | Object Misc | 0.16 µs | 8.80 µs | 55× |
| `toContainKeys` | Object Keys | 0.37 µs | 6.25 µs | 17× |
| `toHaveBeenCalledAfter` | Mocks | 0.72 µs | 5.82 µs | 8× |
| `toHaveBeenCalledBefore` | Mocks | 0.76 µs | 5.81 µs | 8× |
| `toSatisfyAny` | Array / Iterable | 0.33 µs | 3.70 µs | 11× |
| `toHaveThrown` | Mocks | 0.66 µs | 3.48 µs | 5× |
| `toBeInRange` | Array / Iterable | 0.36 µs | 3.00 µs | 8× |
| `toSatisfyAll` | Array / Iterable | 0.26 µs | 2.96 µs | 11× |
| `toIncludeRepeated` | Strings & JSON | 0.50 µs | 1.76 µs | 3× |
| `toEqualCaseInsensitive` | Strings & JSON | 0.27 µs | 0.63 µs | 2× |
| `toContainEntry` | Object Entries | 1.86 µs | 0.33 µs | 0× |
| `toBeEmpty` | Array / Iterable | 0.38 µs | 0.21 µs | 1× |
| `toIncludeMultiple` | Strings & JSON | 0.25 µs | 0.10 µs | 0× |
| `toEndWith` | Strings & JSON | 0.18 µs | 0.06 µs | 0× |
| `toContainKey` | Object Keys | 0.15 µs | 0.04 µs | 0× |
| `toStartWith` | Strings & JSON | 0.19 µs | 0.04 µs | 0× |
| `toBeArrayOfSize` | Array / Iterable | 0.19 µs | 0.03 µs | 0× |

## Scalar, Type, Date, Function & Promise Matchers

| Matcher | Category | Small |
| --- | --- | ---: |
| `toChange` | Scalar / Type / Misc | 4.66 µs |
| `toThrowWithMessage` | Scalar / Type / Misc | 2.85 µs |
| `toReject` | Promises | 2.59 µs |
| `toThrowSatisfying` | Scalar / Type / Misc | 2.38 µs |
| `toChangeTo` | Scalar / Type / Misc | 2.10 µs |
| `toHaveBeenCalledExactlyOnceWith` | Mocks | 1.01 µs |
| `toBeBetween` | Scalar / Type / Misc | 0.52 µs |
| `toResolve` | Promises | 0.40 µs |
| `toBeOdd` | Scalar / Type / Misc | 0.34 µs |
| `toBeAfter` | Scalar / Type / Misc | 0.33 µs |
| `toBeDateString` | Scalar / Type / Misc | 0.31 µs |
| `toBeBeforeOrEqualTo` | Scalar / Type / Misc | 0.30 µs |
| `toBeValidDate` | Scalar / Type / Misc | 0.29 µs |
| `toBeBefore` | Scalar / Type / Misc | 0.28 µs |
| `toBeAfterOrEqualTo` | Scalar / Type / Misc | 0.28 µs |
| `toBePositive` | Scalar / Type / Misc | 0.25 µs |
| `toHaveBeenCalledOnce` | Mocks | 0.22 µs |
| `toBeNegative` | Scalar / Type / Misc | 0.21 µs |
| `toSatisfy` | Scalar / Type / Misc | 0.21 µs |
| `toBeFalse` | Scalar / Type / Misc | 0.20 µs |
| `pass` | Scalar / Type / Misc | 0.20 µs |
| `toBeTrue` | Scalar / Type / Misc | 0.19 µs |
| `toBeSealed` | Scalar / Type / Misc | 0.19 µs |
| `toBeEven` | Scalar / Type / Misc | 0.17 µs |
| `toBeBoolean` | Scalar / Type / Misc | 0.17 µs |
| `toBeExtensible` | Scalar / Type / Misc | 0.16 µs |
| `toBeObject` | Scalar / Type / Misc | 0.16 µs |
| `toBeNumber` | Scalar / Type / Misc | 0.16 µs |
| `toBeInteger` | Scalar / Type / Misc | 0.16 µs |
| `toBeFrozen` | Scalar / Type / Misc | 0.15 µs |
| `toBeWithin` | Scalar / Type / Misc | 0.14 µs |
| `toChangeBy` | Scalar / Type / Misc | 0.14 µs |
| `toBeFunction` | Scalar / Type / Misc | 0.14 µs |
| `toBeString` | Scalar / Type / Misc | 0.13 µs |
| `toBeSymbol` | Scalar / Type / Misc | 0.13 µs |
| `toBeNil` | Scalar / Type / Misc | 0.13 µs |
| `fail` | Scalar / Type / Misc | 0.13 µs |
| `toBeFinite` | Scalar / Type / Misc | 0.12 µs |
| `toBeArray` | Scalar / Type / Misc | 0.12 µs |
| `toBeBigInt` | Scalar / Type / Misc | 0.10 µs |
