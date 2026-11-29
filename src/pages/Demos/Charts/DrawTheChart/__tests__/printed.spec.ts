import {printed} from '../printed';

describe('a place printed in the listings', () => {
  test('should round to a tenth', () => {
    expect(printed.tenths(240 / 7)).toBe('34.3');
  });

  test('should print a whole number without a point', () => {
    expect(printed.tenths(48)).toBe('48');
  });

  test('should print a whole number rounded to from below without a point', () => {
    expect(printed.tenths(59.96)).toBe('60');
  });
});
