import {dayWritten} from '@components/dates/__test_support';
import {lastPlayed} from '../lastPlayed';

const said = (day: string): string => lastPlayed.said(dayWritten(day), dayWritten('2026-12-20'));

describe('when a player last played a friend', () => {
  test('should be today for a game on the same day', () => {
    expect(said('2026-12-20')).toBe('today');
  });

  test('should be yesterday for a game the day before', () => {
    expect(said('2026-12-19')).toBe('yesterday');
  });

  test('should count the days within a week', () => {
    expect(said('2026-12-18')).toBe('2 days ago');
  });

  test('should be last week from seven days', () => {
    expect(said('2026-12-13')).toBe('last week');
  });

  test('should count the weeks within a month', () => {
    expect(said('2026-11-29')).toBe('3 weeks ago');
  });

  test('should be last month from thirty days', () => {
    expect(said('2026-11-20')).toBe('last month');
  });

  test('should be last year from a year', () => {
    expect(said('2025-12-20')).toBe('last year');
  });

  test('should be today when Lichess’s clock is ahead of this one', () => {
    expect(said('2026-12-21')).toBe('today');
  });
});
