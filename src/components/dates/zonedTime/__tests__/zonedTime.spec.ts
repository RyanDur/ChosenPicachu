import {zonedTime} from '../zonedTime';

describe('the time a moment has in a zone', () => {
  const moment = Date.parse('2026-12-20T20:00:00Z');

  test('should count the minutes of a zone that is not a whole hour from UTC', () => {
    expect(zonedTime.minute(moment, 'Asia/Kathmandu')).toBe(45);
  });

  test('should count the hours past midnight', () => {
    expect(zonedTime.hour(moment, 'Asia/Kathmandu')).toBe(1);
  });

  test('should be written with the hour and the minute', () => {
    expect(zonedTime.hourAndMinute(moment, 'Asia/Kathmandu')).toBe('01:45');
  });

  test('should be written with the month and the day', () => {
    expect(zonedTime.monthAndDay(moment, 'Asia/Kathmandu')).toBe('Dec 21');
  });
});
