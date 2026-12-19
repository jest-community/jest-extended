# Matcher Benchmark Results

Generated on Node.js `v26.14.0` (`win32-x64`) — 78/78 matchers, median of 5 rounds (Small: `N=10, M=5`, Large: `N=500, M=500`).

## Top Optimization Candidates

Matchers with `Large >= 0.5 ms` or `Large / Small >= 100×`:

| Matcher | Category | Small | Large | Large / Small |
| --- | --- | ---: | ---: | ---: |
| `toContainAnyEntries` | Object Entries | 37.08 µs | 82.286 ms | 2219× |
| `toIncludeSamePartialMembers` | Array / Iterable | 6.71 µs | 9.449 ms | 1409× |
| `toIncludeAnyMembers` | Array / Iterable | 1.81 µs | 8.428 ms | 4655× |
| `toContainAnyValues` | Object Values | 1.91 µs | 8.265 ms | 4324× |
| `toContainAllKeys` | Object Keys | 4.69 µs | 5.763 ms | 1228× |
| `toIncludeAllPartialMembers` | Array / Iterable | 2.91 µs | 4.821 ms | 1654× |
| `toContainValues` | Object Values | 0.94 µs | 4.531 ms | 4818× |
| `toIncludeSameMembers` | Array / Iterable | 2.27 µs | 4.120 ms | 1816× |
| `toIncludeAllMembers` | Array / Iterable | 0.81 µs | 4.054 ms | 5030× |
| `toContainAllValues` | Object Values | 5.22 µs | 3.999 ms | 766× |
| `toContainAllEntries` | Object Entries | 1.32 µs | 469.99 µs | 357× |

## Collection, Object, String & Mock Matchers

| Matcher | Category | Small | Large | Large / Small |
| --- | --- | ---: | ---: | ---: |
| `toContainAnyEntries` | Object Entries | 37.08 µs | 82.286 ms | 2219× |
| `toIncludeSamePartialMembers` | Array / Iterable | 6.71 µs | 9.449 ms | 1409× |
| `toIncludeAnyMembers` | Array / Iterable | 1.81 µs | 8.428 ms | 4655× |
| `toContainAnyValues` | Object Values | 1.91 µs | 8.265 ms | 4324× |
| `toContainAllKeys` | Object Keys | 4.69 µs | 5.763 ms | 1228× |
| `toIncludeAllPartialMembers` | Array / Iterable | 2.91 µs | 4.821 ms | 1654× |
| `toContainValues` | Object Values | 0.94 µs | 4.531 ms | 4818× |
| `toIncludeSameMembers` | Array / Iterable | 2.27 µs | 4.120 ms | 1816× |
| `toIncludeAllMembers` | Array / Iterable | 0.81 µs | 4.054 ms | 5030× |
| `toContainAllValues` | Object Values | 5.22 µs | 3.999 ms | 766× |
| `toContainAllEntries` | Object Entries | 1.32 µs | 469.99 µs | 357× |
| `toHaveBeenCalledTimesWith` | Mocks | 3.58 µs | 146.33 µs | 41× |
| `jsonMatching` | Strings & JSON | 2.69 µs | 87.77 µs | 33× |
| `toPartiallyContain` | Array / Iterable | 1.68 µs | 39.42 µs | 24× |
| `toContainValue` | Object Values | 0.63 µs | 38.52 µs | 62× |
| `toContainEntries` | Object Entries | 0.49 µs | 18.13 µs | 37× |
| `toBeOneOf` | Array / Iterable | 0.57 µs | 16.75 µs | 29× |
| `toEqualIgnoringWhitespace` | Strings & JSON | 0.43 µs | 10.74 µs | 25× |
| `toContainAnyKeys` | Object Keys | 0.19 µs | 10.16 µs | 53× |
| `toBeEmptyObject` | Object Misc | 0.12 µs | 6.71 µs | 58× |
| `toContainKeys` | Object Keys | 0.13 µs | 3.35 µs | 26× |
| `toHaveBeenCalledBefore` | Mocks | 0.36 µs | 3.04 µs | 8× |
| `toHaveBeenCalledAfter` | Mocks | 0.33 µs | 2.90 µs | 9× |
| `toSatisfyAny` | Array / Iterable | 0.21 µs | 2.35 µs | 11× |
| `toHaveThrown` | Mocks | 1.12 µs | 1.88 µs | 2× |
| `toSatisfyAll` | Array / Iterable | 0.17 µs | 1.52 µs | 9× |
| `toBeInRange` | Array / Iterable | 0.20 µs | 1.48 µs | 7× |
| `toIncludeRepeated` | Strings & JSON | 0.25 µs | 1.38 µs | 6× |
| `toEqualCaseInsensitive` | Strings & JSON | 0.10 µs | 0.45 µs | 5× |
| `toBeEmpty` | Array / Iterable | 0.61 µs | 0.24 µs | 0× |
| `toContainEntry` | Object Entries | 0.28 µs | 0.09 µs | 0× |
| `toInclude` | Strings & JSON | 0.10 µs | 0.06 µs | 1× |
| `toIncludeMultiple` | Strings & JSON | 0.14 µs | 0.05 µs | 0× |
| `toBeArrayOfSize` | Array / Iterable | 0.23 µs | 0.05 µs | 0× |
| `toStartWith` | Strings & JSON | 0.09 µs | 0.03 µs | 0× |
| `toContainKey` | Object Keys | 0.09 µs | 0.03 µs | 0× |
| `toEndWith` | Strings & JSON | 0.06 µs | 0.03 µs | 0× |

## Scalar, Type, Date, Function & Promise Matchers

| Matcher | Category | Small |
| --- | --- | ---: |
| `toChange` | Scalar / Type / Misc | 2.27 µs |
| `toChangeBy` | Scalar / Type / Misc | 1.10 µs |
| `toThrowWithMessage` | Scalar / Type / Misc | 1.10 µs |
| `toReject` | Promises | 1.02 µs |
| `toChangeTo` | Scalar / Type / Misc | 0.85 µs |
| `toHaveBeenCalledExactlyOnceWith` | Mocks | 0.53 µs |
| `toResolve` | Promises | 0.22 µs |
| `toBeBetween` | Scalar / Type / Misc | 0.18 µs |
| `toHaveBeenCalledOnce` | Mocks | 0.16 µs |
| `toBeOdd` | Scalar / Type / Misc | 0.13 µs |
| `toBeAfter` | Scalar / Type / Misc | 0.11 µs |
| `toBeBefore` | Scalar / Type / Misc | 0.10 µs |
| `toBeAfterOrEqualTo` | Scalar / Type / Misc | 0.09 µs |
| `toBeValidDate` | Scalar / Type / Misc | 0.08 µs |
| `toBeDateString` | Scalar / Type / Misc | 0.08 µs |
| `toBeNaN` | Scalar / Type / Misc | 0.08 µs |
| `toBeArray` | Scalar / Type / Misc | 0.07 µs |
| `toBeDate` | Scalar / Type / Misc | 0.07 µs |
| `toBeBeforeOrEqualTo` | Scalar / Type / Misc | 0.06 µs |
| `toBeTrue` | Scalar / Type / Misc | 0.06 µs |
| `toBeSymbol` | Scalar / Type / Misc | 0.06 µs |
| `fail` | Scalar / Type / Misc | 0.06 µs |
| `toBeFalse` | Scalar / Type / Misc | 0.05 µs |
| `toSatisfy` | Scalar / Type / Misc | 0.05 µs |
| `toBePositive` | Scalar / Type / Misc | 0.05 µs |
| `toBeBoolean` | Scalar / Type / Misc | 0.05 µs |
| `pass` | Scalar / Type / Misc | 0.05 µs |
| `toBeNegative` | Scalar / Type / Misc | 0.05 µs |
| `toBeEven` | Scalar / Type / Misc | 0.05 µs |
| `toBeFinite` | Scalar / Type / Misc | 0.05 µs |
| `toBeFunction` | Scalar / Type / Misc | 0.04 µs |
| `toBeObject` | Scalar / Type / Misc | 0.04 µs |
| `toBeExtensible` | Scalar / Type / Misc | 0.04 µs |
| `toBeNil` | Scalar / Type / Misc | 0.04 µs |
| `toBeWithin` | Scalar / Type / Misc | 0.04 µs |
| `toBeInteger` | Scalar / Type / Misc | 0.04 µs |
| `toBeString` | Scalar / Type / Misc | 0.04 µs |
| `toBeBigInt` | Scalar / Type / Misc | 0.03 µs |
| `toBeFrozen` | Scalar / Type / Misc | 0.03 µs |
| `toBeSealed` | Scalar / Type / Misc | 0.02 µs |
| `toBeNumber` | Scalar / Type / Misc | 0.02 µs |
