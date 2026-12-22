import * as fs from 'fs';
import * as path from 'path';
import * as matchers from 'src/matchers/index';

expect.extend(matchers);

// This does not test all matchers, just couple random ones to check
// if imports work correctly.

describe('positive matcher', () => {
  test('.toBeEven', () => {
    expect(2).toBeEven();
  });
});

describe('negative matcher', () => {
  test('.not.toBeWithin', () => {
    expect(1).not.toBeWithin(10, 20);
  });
});

describe('asymmetric matchers', () => {
  describe('positive matchers', () => {
    test('.toSatisfy', () => {
      expect(4).toEqual(expect.toSatisfy(num => num === 4));
    });

    test('.toEqual', () => {
      expect([]).toEqual(expect.toBeArray());
    });
  });

  describe('negative matchers', () => {
    test('not.toStartWith', () => {
      const data = 'bob';
      expect(data).not.toEqual(expect.toStartWith('alice'));
      expect(data).toEqual(expect.not.toStartWith('alice'));
    });

    test('not.toContainKey', () => {
      const data = { hello: 'world' };
      expect(data).not.toEqual(expect.toContainKey('foo'));
      expect(data).toEqual(expect.not.toContainKey('foo'));
    });
  });
});

describe('all matchers', () => {
  test('must be exported', () => {
    const directories = fs.readdirSync(path.join(__dirname, '../../src/matchers')).filter(n => n !== 'index.ts');
    const namedMatchers = Object.keys(matchers);

    try {
      expect(namedMatchers).toHaveLength(directories.length);
    } catch (error) {
      const missing = new Set(directories.filter(dir => !namedMatchers.includes(dir)));
      console.error('Missing', missing);
      throw error;
    }
  });

  describe('must be functions', () => {
    test.each(Object.entries(matchers))('%s', (_, matcher) => {
      expect(typeof matcher).toBe('function');
    });
  });
});
