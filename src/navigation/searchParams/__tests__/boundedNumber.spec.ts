import {boundedNumber} from '@navigation/searchParams/boundedNumber';

const pages = boundedNumber.between(1, Infinity);
const sizes = boundedNumber.between(1, 100);

describe('a number the address holds between two bounds', () => {
  test('should read a number inside the bounds', () => {
    expect(pages.decode('3')).toBe(3);
  });

  test('should read the least itself', () => {
    expect(pages.decode('1')).toBe(1);
  });

  test('should read the most itself', () => {
    expect(sizes.decode('100')).toBe(100);
  });

  test('should refuse a number below the least', () => {
    expect(pages.decode('0')).toBeNull();
  });

  test('should refuse a number above the most', () => {
    expect(sizes.decode('101')).toBeNull();
  });
});
