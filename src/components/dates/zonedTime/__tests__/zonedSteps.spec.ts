import {zonedSteps} from '../zonedSteps';
import {zoneNamed} from '../../__test_support';

const kathmandu = zoneNamed('Asia/Kathmandu');
const chicago = zoneNamed('America/Chicago');
const havana = zoneNamed('America/Havana');

const between = (from: string, to: string) => ({from: Date.parse(from), to: Date.parse(to)});
const inUTC = (moments: readonly number[]): string[] =>
  moments.map(moment => new Date(moment).toISOString().slice(0, 16));

describe('the steps between two moments', () => {
  test('should take both ends when each starts a minute', () => {
    expect(inUTC(zonedSteps.minutes(between('2026-12-20T20:00:00Z', '2026-12-20T20:02:00Z'))))
      .toEqual(['2026-12-20T20:00', '2026-12-20T20:01', '2026-12-20T20:02']);
  });

  test('should start each hour when the zone’s own clock does', () => {
    expect(inUTC(zonedSteps.hours(between('2026-12-20T20:00:00Z', '2026-12-20T22:00:00Z'), kathmandu)))
      .toEqual(['2026-12-20T20:15', '2026-12-20T21:15']);
  });

  test('should start an hour twice when the clocks repeat it', () => {
    expect(inUTC(zonedSteps.hours(between('2026-11-01T05:30:00Z', '2026-11-01T08:30:00Z'), chicago)))
      .toEqual(['2026-11-01T06:00', '2026-11-01T07:00', '2026-11-01T08:00']);
  });

  test('should be none when no hour begins inside', () => {
    expect(zonedSteps.hours(between('2026-12-20T20:01:00Z', '2026-12-20T20:59:00Z'), 'UTC')).toEqual([]);
  });

  test('should start every other day at its own midnight, over a day the clocks shorten', () => {
    expect(inUTC(zonedSteps.everyOtherDay(between('2026-03-06T12:00:00Z', '2026-03-10T12:00:00Z'), chicago)))
      .toEqual(['2026-03-08T06:00', '2026-03-10T05:00']);
  });

  test('should start every other day at one o’clock where the clocks skip its midnight', () => {
    expect(inUTC(zonedSteps.everyOtherDay(between('2023-03-11T12:00:00Z', '2023-03-13T12:00:00Z'), havana)))
      .toEqual(['2023-03-12T05:00']);
  });

  test('should keep the same every other day when the stretch moves on a day', () => {
    const shown = zonedSteps.everyOtherDay(between('2026-12-20T12:00:00Z', '2026-12-27T12:00:00Z'), kathmandu);

    const movedOn = zonedSteps.everyOtherDay(between('2026-12-21T12:00:00Z', '2026-12-28T12:00:00Z'), kathmandu);

    expect(movedOn.slice(0, 3)).toEqual(shown.slice(-3));
  });
});
