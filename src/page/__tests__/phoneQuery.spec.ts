import {has} from '@ryandur/sand';
import {describe, expect, test} from 'vitest';
import {phoneQuery} from '../phoneQuery';

const sheets: Record<string, string> = import.meta.glob('/src/**/*.css', {query: '?raw', import: 'default', eager: true});

const [upright, sideways] = phoneQuery.split(', ');
const [, uprightWidth] = /^\(width <= (\d+px)\)$/.exec(upright) ?? [];
const [, sidewaysWidth, sidewaysHeight] = /^\(width <= (\d+px)\) and \(height <= (\d+px)\)$/.exec(sideways) ?? [];
const notAPhone = `(width > ${sidewaysWidth}), (width > ${uprightWidth}) and (height > ${sidewaysHeight})`;

const copiesOf = (css: string, shape: RegExp): string[] =>
  [...css.matchAll(/@media ([^{]*?)\s*\{/g)].flatMap(([, query]) => [...query.matchAll(shape)].map(([copy]) => copy));

const wholeShape = /\(width <= \d+px\), \(width <= \d+px\) and \(height <= \d+px\)/g;
const sidewaysShape = /\(width <= \d+px\) and \(height <= \d+px\)/g;
const notAPhoneShape = /\(width > \d+px\), \(width > \d+px\) and \(height > \d+px\)/g;

const strays = (shape: RegExp, written: string) => Object.entries(sheets).flatMap(([path, css]) =>
  copiesOf(css, shape).filter(query => query !== written).map(query => `${path} writes ${query}`));

describe('the phone query the style sheets copy by hand', () => {
  test('is read as an upright half and a sideways half', () => {
    expect([uprightWidth, sidewaysWidth, sidewaysHeight]).toEqual(['600px', '1100px', '600px']);
  });

  test('is found whole in a sheet, whatever its numbers', () => {
    expect(copiesOf('@media (width <= 610px), (width <= 1000px) and (height <= 500px) {}', wholeShape))
      .toEqual(['(width <= 610px), (width <= 1000px) and (height <= 500px)']);
  });

  test('is found inside a query that adds another condition to it', () => {
    expect(copiesOf('@media (width <= 610px), (width <= 1000px) and (height <= 500px), (pointer: coarse) {}', wholeShape))
      .toEqual(['(width <= 610px), (width <= 1000px) and (height <= 500px)']);
  });

  test('is found as its sideways half, whatever its numbers', () => {
    expect(copiesOf('@media (width <= 1000px) and (height <= 500px) {}', sidewaysShape))
      .toEqual(['(width <= 1000px) and (height <= 500px)']);
  });

  test('is found as the query for a window that is not a phone, whatever its numbers', () => {
    expect(copiesOf('@media (width > 1000px), (width > 610px) and (height > 500px) {}', notAPhoneShape))
      .toEqual(['(width > 1000px), (width > 610px) and (height > 500px)']);
  });

  test('is written whole as phoneQuery says it', () => {
    expect(strays(wholeShape, phoneQuery)).toEqual([]);
  });

  test('is written as its sideways half as phoneQuery says it', () => {
    expect(strays(sidewaysShape, sideways)).toEqual([]);
  });

  test('is turned around, for a window that is not a phone, as phoneQuery says it', () => {
    expect(strays(notAPhoneShape, notAPhone)).toEqual([]);
  });

  test('is copied by the sheets in all three forms', () => {
    const copied = [wholeShape, sidewaysShape, notAPhoneShape]
      .map(shape => Object.values(sheets).some(css => has(copiesOf(css, shape))));

    expect(copied).toEqual([true, true, true]);
  });
});
