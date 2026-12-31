import {calendarDistance} from '../calendarDistance';
import {dayWritten} from '../__test_support';

describe('counting between two days', () => {
  test('should leave out a year not yet whole', () => {
    expect(calendarDistance.years(dayWritten('1984-06-02'), dayWritten('2026-06-01'))).toBe(41);
  });

  test('should count a year on the day it is whole', () => {
    expect(calendarDistance.years(dayWritten('1984-06-02'), dayWritten('2026-06-02'))).toBe(42);
  });

  test('should count a month on the last day of a shorter one', () => {
    expect(calendarDistance.months(dayWritten('2026-01-31'), dayWritten('2026-02-28'))).toBe(1);
  });

  test('should count the days from one to the other, over a leap day', () => {
    expect(calendarDistance.days(dayWritten('2024-02-28'), dayWritten('2024-03-01'))).toBe(2);
  });
});
