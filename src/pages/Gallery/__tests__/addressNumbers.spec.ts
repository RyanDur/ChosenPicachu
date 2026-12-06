import {addressNumbers} from '@pages/Gallery/addressNumbers';

describe('a page number the address holds', () => {
  test('should read the largest page number a field can hold exactly', () => {
    expect(addressNumbers.page.decode('9007199254740991')).toBe(9007199254740991);
  });

  test('should refuse a page number past the largest a field can hold exactly', () => {
    expect(addressNumbers.page.decode('9007199254740993')).toBeNull();
  });
});
