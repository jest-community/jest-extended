import { jsonMatching } from 'src/index';

expect.extend({ jsonMatching });

test('matches a JSON string in a mock call regardless of key order and whitespace', () => {
  const fetchMock = jest.fn();
  fetchMock('/users', { body: '{ "name": "Ada", "id": 42 }' });

  expect(fetchMock).toHaveBeenCalledWith(
    '/users',
    expect.objectContaining({ body: expect.jsonMatching({ id: expect.any(Number), name: 'Ada' }) }),
  );
});

test('supports explicit partial and unordered matching', () => {
  expect('{"id":42,"fields":["name","email"]}').toEqual(
    expect.jsonMatching(expect.objectContaining({ fields: expect.arrayContaining(['email', 'name']) })),
  );
  expect('{"id":42,"fields":[]}').toEqual(expect.not.jsonMatching({ id: 42 }));
  expect('[1,2]').toEqual(expect.not.jsonMatching([2, 1]));
});

test.each([
  ['null', null],
  ['true', true],
  ['42', 42],
  ['"Ada"', 'Ada'],
])('matches the JSON primitive %s', (received, expected) => {
  expect(received).jsonMatching(expected);
});

test.each(['{"id":}', '', null, 42, { id: 42 }])('treats invalid input %p as a mismatch', received => {
  expect(received).toEqual(expect.not.jsonMatching(received));
  expect(() => expect(received).jsonMatching(received)).toThrow('Expected a valid JSON string.');
});

test('reports the parsed value when a standalone comparison fails', () => {
  expect(() => expect('{"name":"Ada"}').jsonMatching({ name: 'Grace' })).toThrow(/"name": "Ada"/);
  expect(() => expect('"Ada"').not.jsonMatching('Ada')).toThrow('Expected: not');
});
