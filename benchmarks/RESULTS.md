# Matcher Benchmark Results

Generated on Node.js `v26.14.0` (`win32-x64`) — 76/76 matchers, median of 5 rounds (Small: `N=10, M=5`, Large: `N=500, M=500`).

## Top Optimization Candidates

Matchers with `Large >= 0.5 ms` or `Large / Small >= 100×`:

| Matcher | Category | Small | Large | Large / Small |
| --- | --- | ---: | ---: | ---: |
| `toContainAnyValues` | Object Values | 3.32 µs | 10.039 ms | 3022× |
| `toIncludeAnyMembers` | Array / Iterable | 2.32 µs | 8.457 ms | 3650× |
| `toIncludeAllPartialMembers` | Array / Iterable | 4.33 µs | 7.847 ms | 1814× |
| `toIncludeSamePartialMembers` | Array / Iterable | 6.25 µs | 7.308 ms | 1170× |
| `toIncludeSameMembers` | Array / Iterable | 2.91 µs | 6.095 ms | 2094× |
| `toContainValues` | Object Values | 1.69 µs | 5.652 ms | 3352× |
| `toIncludeAllMembers` | Array / Iterable | 1.02 µs | 5.548 ms | 5457× |
| `toContainAllValues` | Object Values | 2.67 µs | 4.854 ms | 1819× |
| `toBeEmptyObject` | Object Misc | 0.12 µs | 13.45 µs | 112× |

## Collection, Object, String & Mock Matchers

| Matcher | Category | Small | Large | Large / Small |
| --- | --- | ---: | ---: | ---: |
| `toContainAnyValues` | Object Values | 3.32 µs | 10.039 ms | 3022× |
| `toIncludeAnyMembers` | Array / Iterable | 2.32 µs | 8.457 ms | 3650× |
| `toIncludeAllPartialMembers` | Array / Iterable | 4.33 µs | 7.847 ms | 1814× |
| `toIncludeSamePartialMembers` | Array / Iterable | 6.25 µs | 7.308 ms | 1170× |
| `toIncludeSameMembers` | Array / Iterable | 2.91 µs | 6.095 ms | 2094× |
| `toContainValues` | Object Values | 1.69 µs | 5.652 ms | 3352× |
| `toIncludeAllMembers` | Array / Iterable | 1.02 µs | 5.548 ms | 5457× |
| `toContainAllValues` | Object Values | 2.67 µs | 4.854 ms | 1819× |
| `toHaveBeenCalledTimesWith` | Mocks | 8.72 µs | 382.37 µs | 44× |
| `jsonMatching` | Strings & JSON | 4.41 µs | 150.13 µs | 34× |
| `toContainValue` | Object Values | 2.14 µs | 61.40 µs | 29× |
| `toPartiallyContain` | Array / Iterable | 1.74 µs | 60.09 µs | 35× |
| `toContainAllEntries` | Object Entries | 1.88 µs | 53.67 µs | 28× |
| `toEqualIgnoringWhitespace` | Strings & JSON | 1.54 µs | 29.62 µs | 19× |
| `toContainEntries` | Object Entries | 1.09 µs | 25.76 µs | 24× |
| `toContainAllKeys` | Object Keys | 0.90 µs | 23.83 µs | 26× |
| `toBeOneOf` | Array / Iterable | 0.79 µs | 23.71 µs | 30× |
| `toContainAnyKeys` | Object Keys | 0.27 µs | 14.03 µs | 52× |
| `toContainAnyEntries` | Object Entries | 0.77 µs | 13.87 µs | 18× |
| `toBeEmptyObject` | Object Misc | 0.12 µs | 13.45 µs | 112× |
| `toContainKeys` | Object Keys | 0.26 µs | 6.24 µs | 24× |
| `toIncludeRepeated` | Strings & JSON | 0.64 µs | 4.79 µs | 8× |
| `toHaveBeenCalledAfter` | Mocks | 0.39 µs | 4.72 µs | 12× |
| `toHaveBeenCalledBefore` | Mocks | 0.48 µs | 4.62 µs | 10× |
| `toSatisfyAny` | Array / Iterable | 0.17 µs | 2.80 µs | 17× |
| `toHaveThrown` | Mocks | 0.49 µs | 2.53 µs | 5× |
| `toBeInRange` | Array / Iterable | 0.19 µs | 2.17 µs | 12× |
| `toSatisfyAll` | Array / Iterable | 0.21 µs | 1.94 µs | 9× |
| `toEqualCaseInsensitive` | Strings & JSON | 0.43 µs | 1.41 µs | 3× |
| `toContainEntry` | Object Entries | 0.93 µs | 0.37 µs | 0× |
| `toIncludeMultiple` | Strings & JSON | 0.59 µs | 0.15 µs | 0× |
| `toStartWith` | Strings & JSON | 0.31 µs | 0.15 µs | 0× |
| `toEndWith` | Strings & JSON | 0.31 µs | 0.11 µs | 0× |
| `toBeEmpty` | Array / Iterable | 0.39 µs | 0.09 µs | 0× |
| `toContainKey` | Object Keys | 0.13 µs | 0.05 µs | 0× |
| `toBeArrayOfSize` | Array / Iterable | 0.09 µs | 0.02 µs | 0× |

## Scalar, Type, Date, Function & Promise Matchers

| Matcher | Category | Small |
| --- | --- | ---: |
| `toChange` | Scalar / Type / Misc | 2.26 µs |
| `toHaveBeenCalledExactlyOnceWith` | Mocks | 1.30 µs |
| `toChangeBy` | Scalar / Type / Misc | 1.17 µs |
| `toReject` | Promises | 1.16 µs |
| `toThrowSatisfying` | Scalar / Type / Misc | 1.14 µs |
| `toThrowWithMessage` | Scalar / Type / Misc | 1.09 µs |
| `toChangeTo` | Scalar / Type / Misc | 0.90 µs |
| `toBeBetween` | Scalar / Type / Misc | 0.41 µs |
| `toResolve` | Promises | 0.26 µs |
| `toBeDateString` | Scalar / Type / Misc | 0.26 µs |
| `toBeAfterOrEqualTo` | Scalar / Type / Misc | 0.22 µs |
| `toBeOdd` | Scalar / Type / Misc | 0.22 µs |
| `toHaveBeenCalledOnce` | Mocks | 0.21 µs |
| `toBeAfter` | Scalar / Type / Misc | 0.20 µs |
| `toBeBigInt` | Scalar / Type / Misc | 0.18 µs |
| `toBeBefore` | Scalar / Type / Misc | 0.16 µs |
| `toBeBeforeOrEqualTo` | Scalar / Type / Misc | 0.13 µs |
| `toBeFalse` | Scalar / Type / Misc | 0.13 µs |
| `toBeEven` | Scalar / Type / Misc | 0.13 µs |
| `toBeBoolean` | Scalar / Type / Misc | 0.12 µs |
| `toBePositive` | Scalar / Type / Misc | 0.11 µs |
| `toBeInteger` | Scalar / Type / Misc | 0.11 µs |
| `toBeValidDate` | Scalar / Type / Misc | 0.10 µs |
| `toBeNegative` | Scalar / Type / Misc | 0.09 µs |
| `toBeArray` | Scalar / Type / Misc | 0.09 µs |
| `toBeTrue` | Scalar / Type / Misc | 0.08 µs |
| `toBeObject` | Scalar / Type / Misc | 0.07 µs |
| `toBeFinite` | Scalar / Type / Misc | 0.07 µs |
| `toBeNumber` | Scalar / Type / Misc | 0.06 µs |
| `toBeFrozen` | Scalar / Type / Misc | 0.05 µs |
| `toBeNil` | Scalar / Type / Misc | 0.05 µs |
| `pass` | Scalar / Type / Misc | 0.05 µs |
| `toBeWithin` | Scalar / Type / Misc | 0.05 µs |
| `toSatisfy` | Scalar / Type / Misc | 0.05 µs |
| `toBeExtensible` | Scalar / Type / Misc | 0.05 µs |
| `fail` | Scalar / Type / Misc | 0.04 µs |
| `toBeString` | Scalar / Type / Misc | 0.03 µs |
| `toBeSymbol` | Scalar / Type / Misc | 0.03 µs |
| `toBeFunction` | Scalar / Type / Misc | 0.02 µs |
| `toBeSealed` | Scalar / Type / Misc | 0.02 µs |
