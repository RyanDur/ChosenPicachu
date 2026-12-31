import {calendarDay} from '../calendarDay';
import {zoneNamed} from '../__test_support';
import {machineZone} from '@__test_support/machineZone';

describe('a calendar day', () => {
  test('should not be read from an empty field', () => {
    expect(calendarDay.read('').isNothing).toBe(true);
  });

  test('should not be read from a day no month has', () => {
    expect(calendarDay.read('1984-02-30').isNothing).toBe(true);
  });

  test('should not be read from a full moment', () => {
    expect(calendarDay.read('1984-06-02T05:00:00.000Z').isNothing).toBe(true);
  });

  test('should not be read from a year of more than four digits', () => {
    expect(calendarDay.read('+010000-01-01').isNothing).toBe(true);
  });

  test('should be read from a year, a month and a date', () => {
    expect(calendarDay.read('1984-06-02').orNull()).toBe('1984-06-02');
  });

  test('should be read from a year still being typed', () => {
    expect(calendarDay.read('0019-06-02').orNull()).toBe('0019-06-02');
  });

  describe('on a machine in Samoa, which skipped the day', () => {
    machineZone.setTo('Pacific/Apia');

    test('should still be read', () => {
      expect(calendarDay.read('2011-12-30').orNull()).toBe('2011-12-30');
    });
  });

  test('should be the day before for a zone where midnight has not come', () => {
    expect(calendarDay.of(Date.parse('2026-12-20T03:00:00Z'), zoneNamed('America/Chicago'))).toBe('2026-12-19');
  });

  test('should be the day after for a zone where midnight has passed', () => {
    expect(calendarDay.of(Date.parse('2026-12-20T20:00:00Z'), zoneNamed('Asia/Kathmandu'))).toBe('2026-12-21');
  });
});
