import * as matcher from 'src/matchers/toChangeBy';
import { Counter } from '../fixtures/counter';

expect.extend(matcher);

describe('.toChangeBy', () => {
  test('passes when given a value that the mutator increments', () => {
    let value = 0;
    expect(() => value--).toChangeBy(() => value, -1);
  });

  test('passes when mutating a counter', () => {
    const counter = new Counter();
    expect(counter.increment).toChangeBy(counter.count);
  });

  test('passes when resetting a counter', () => {
    const counter = new Counter();
    counter.increment();
    expect(() => {
      counter.increment();
      counter.increment();
    }).toChangeBy(() => counter.count(), 2);
  });

  test('fails when a given value does not increment', () => {
    const value = 0;
    expect(() => expect(() => value).toChangeBy(() => value)).toThrowErrorMatchingSnapshot();
  });

  test('fails when not mutating a counter', () => {
    const counter = new Counter();
    expect(() => expect(counter.count).toChangeBy(counter.count)).toThrowErrorMatchingSnapshot();
  });

  test('passes when resetting a counter back', () => {
    const counter = new Counter();
    counter.increment();
    counter.increment();
    counter.increment();
    expect(() => counter.reset()).toChangeBy(() => counter.count(), -3);
  });

  test('defaults to 1n when incrementing a BigInt', () => {
    let value = 0n;
    expect(() => value++).toChangeBy(() => value);
  });

  test('fails with 1n in the message when a BigInt does not change with the default amount', () => {
    const value = 0n;
    expect(() => expect(() => value).toChangeBy(() => value)).toThrowErrorMatchingSnapshot();
  });

  test('keeps an explicit number distinct from a BigInt change', () => {
    let value = 0n;
    expect(() => value++).not.toChangeBy(() => value, 1);
  });

  test('passes when given a BigInt value that the mutator decrements', () => {
    let value = 10n;
    expect(() => {
      value = value - 1n;
    }).toChangeBy(() => value, -1n);
  });

  test('fails when a given BigInt value does not change', () => {
    const value = 5n;
    expect(() => expect(() => value).toChangeBy(() => value, 1n)).toThrowErrorMatchingSnapshot();
  });
});

describe('.not.toChangeBy', () => {
  test('passes when given a mutator that does not increment the value', () => {
    const value = 0;
    expect(() => value).not.toChangeBy(() => value, 1);
  });

  test('passes when not mutating a counter', () => {
    const counter = new Counter();
    expect(counter.count).not.toChangeBy(counter.count, 1);
  });

  test('fails when resetting a counter', () => {
    const counter = new Counter();
    expect(() => {
      counter.increment();
      counter.increment();
      counter.increment();
      counter.reset();
    }).not.toChangeBy(() => counter.count(), -3);
  });

  test('fails when mutating a counter', () => {
    const counter = new Counter();
    expect(() => expect(counter.increment).not.toChangeBy(counter.count, 1)).toThrowErrorMatchingSnapshot();
  });

  test('fails when a value expected not to change defies all expectations and changes', () => {
    let value = 0;
    expect(() => expect(() => value++).not.toChangeBy(() => value, 1)).toThrowErrorMatchingSnapshot();
  });

  test('passes when given a BigInt mutator that does not change the value', () => {
    const value = 10n;
    expect(() => value).not.toChangeBy(() => value, 1n);
  });

  test('fails when given a BigInt mutator that does change the value', () => {
    let value = 10n;
    expect(() =>
      expect(() => {
        value = value + 1n;
      }).not.toChangeBy(() => value, 1n),
    ).toThrowErrorMatchingSnapshot();
  });
});
