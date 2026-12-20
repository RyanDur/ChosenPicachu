import {lastPlayed} from '../lastPlayed';

const now = new Date(2026, 11, 20, 9).getTime();

const said = (year: number, month: number, date: number, hour = 12): string =>
  lastPlayed.said(new Date(year, month - 1, date, hour).getTime(), now);

describe('when a player last played a friend', () => {
  test('should be today for a game since midnight', () => {
    expect(said(2026, 12, 20, 1)).toBe('today');
  });

  test('should be yesterday for a game late the evening before', () => {
    expect(said(2026, 12, 19, 23)).toBe('yesterday');
  });

  test('should count the days within a week', () => {
    expect(said(2026, 12, 18)).toBe('2 days ago');
  });

  test('should be last week from seven days', () => {
    expect(said(2026, 12, 13)).toBe('last week');
  });

  test('should count the weeks within a month', () => {
    expect(said(2026, 11, 29)).toBe('3 weeks ago');
  });

  test('should be last month from thirty days', () => {
    expect(said(2026, 11, 20)).toBe('last month');
  });

  test('should be last year from a year', () => {
    expect(said(2025, 12, 20)).toBe('last year');
  });

  test('should be today when Lichess’s clock is ahead of this one', () => {
    expect(said(2026, 12, 21)).toBe('today');
  });
});
