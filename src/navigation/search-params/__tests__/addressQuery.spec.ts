import {addressQuery} from '@navigation/search-params';

describe('an address’s query', () => {
  test('should leave a comma plain, so a list reads as written', () => {
    expect(addressQuery.fromChoices({charts: 'candles,price'})).toBe('?charts=candles,price');
  });

  test('should leave a colon plain, so a chart’s period reads as written', () => {
    expect(addressQuery.fromChoices({charts: 'candles:day'})).toBe('?charts=candles:day');
  });

  test('should leave a slash plain, so the place a reader left in a section reads as written', () => {
    expect(addressQuery.fromChoices({'demos-place': 'tables/menu'})).toBe('?demos-place=tables/menu');
  });

  test('should encode an ampersand, which would start another param', () => {
    expect(addressQuery.fromChoices({search: 'cats&dogs'})).toBe('?search=cats%26dogs');
  });

  test('should encode an equals sign, which would end the param’s name', () => {
    expect(addressQuery.fromChoices({search: 'a=b'})).toBe('?search=a%3Db');
  });

  test('should encode a hash, which would start the fragment', () => {
    expect(addressQuery.fromChoices({search: 'no#1'})).toBe('?search=no%231');
  });

  test('should encode a percent sign, which would start an escape', () => {
    expect(addressQuery.fromChoices({search: '100%'})).toBe('?search=100%25');
  });

  test('should encode a space', () => {
    expect(addressQuery.fromChoices({search: 'blue horse'})).toBe('?search=blue+horse');
  });

  test('should write a number as its digits', () => {
    expect(addressQuery.fromChoices({page: 3})).toBe('?page=3');
  });

  test('should leave out a param with no value', () => {
    expect(addressQuery.fromChoices({page: 3, tab: undefined})).toBe('?page=3');
  });

  test('should write nothing for no params', () => {
    expect(addressQuery.fromChoices({})).toBe('');
  });

  test('should keep the params in the order it is given them', () => {
    expect(addressQuery.fromParams(new URLSearchParams([['wears', 'opacity'], ['charts', 'pie,price']])))
      .toBe('?wears=opacity&charts=pie,price');
  });

  test('should read back through URLSearchParams as the values it was given', () => {
    const values = {charts: 'candles:day,price', search: 'cats & dogs = 100% #1'};

    expect(Object.fromEntries(new URLSearchParams(addressQuery.fromChoices(values)))).toEqual(values);
  });
});
