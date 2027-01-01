import * as matcher from 'src/matchers/toEqualIgnoringWhitespace';

expect.extend(matcher);

describe('.toEqualIgnoringWhitespace', () => {
  test.each([123, new String('1 23')])('treats non-string inputs as mismatches (%p)', value => {
    const runtimeExpected = value as unknown as string;

    expect(() => expect('1 23').toEqualIgnoringWhitespace(runtimeExpected)).toThrow('Expected two primitive strings');
    expect('1 23').not.toEqualIgnoringWhitespace(runtimeExpected);
    expect(() => expect(value).toEqualIgnoringWhitespace('1 23')).toThrow('Expected two primitive strings');
    expect(value).not.toEqualIgnoringWhitespace('1 23');
  });

  it('should pass if strings are equal ignoring white-space', () => {
    expect('SELECT * from TABLE WHERE CONDITION = "5"').toEqualIgnoringWhitespace(`
            SELECT * from TABLE
            WHERE CONDITION = "5"
        `);

    expect('SELECT * from TABLE WHERE CONDITION = "5"').toEqualIgnoringWhitespace(`
            SELECT 
            * 
            from 
            TABLE 
            WHERE 
            CONDITION="5"
        `);

    expect(`
            diff.forEach((diffObject) => {
                if(diffObject.value.trim())
                    return;
                diffObject.added = diffObject.removed = undefined;
            });
        `).toEqualIgnoringWhitespace(`
            diff.forEach((diffObject) => {
                if(diffObject.value.trim()) return;
                diffObject.added = diffObject.removed = undefined;
            });
        `);

    expect(() =>
      expect('.class { cssRule: value; }').toEqualIgnoringWhitespace('#id { cssRule: value; }'),
    ).toThrowErrorMatchingSnapshot();
  });

  it('should not pass if strings are not equal, ignoring white-space', () => {
    expect('SELECT * from TABLE WHERE CONDITION = "5"').not.toEqualIgnoringWhitespace(`
            WHERE CONDITION = "5" 
            SELECT * from TABLE
        `);

    expect('SELECT * from TABLE WHERE CONDITION = "5"').not.toEqualIgnoringWhitespace(`
            SELECT * from TABLE
            WHERE CONDITION = "555"
        `);

    expect('SELECT * from TABLE WHERE CONDITION = "5"').not.toEqualIgnoringWhitespace(`
            WHERE CONDITION = "5"
        `);

    expect('SELECT * from TABLE WHERE CONDITION = "5"').not.toEqualIgnoringWhitespace(`
            select * from table 
            where condition="5"
    `);

    expect(`
            import React from 'react';
        `).not.toEqualIgnoringWhitespace(`
            import {Component} from 'react';
        `);

    expect(() =>
      expect('.class { cssRule: value; }').not.toEqualIgnoringWhitespace(`
            .class { 
                cssRule: value; 
            }
        `),
    ).toThrowErrorMatchingSnapshot();
  });

  it('should fail if strings are not equal, ignoring white-space', () => {
    expect(() =>
      expect('SELECT * from TABLE WHERE CONDITION = "5"').toEqualIgnoringWhitespace(`
        WHERE CONDITION = "5" 
        SELECT * from TABLE
      `),
    ).toThrowErrorMatchingSnapshot();
  });
});
