import {format} from 'date-fns';
import {millisecondsInHour, millisecondsInMinute} from 'date-fns/constants';
import {readerZone} from '@__test_support/readerZone';
import {Period} from '@components/market/candles';
import {periodDisplay} from '../periodDisplay';

const every = (count: number, stepMilliseconds: number, from: string): number[] =>
  Array.from({length: count}, (_, index) => Date.parse(from) + index * stepMilliseconds);

const ticksShown = (period: Period, times: readonly number[]): string[] =>
  periodDisplay.ticks[period](times).map(at => format(at, 'MMM d HH:mm'));

describe('the hour', () => {
  test('has no ticks in an empty window', () => {
    expect(ticksShown(Period.hour, [])).toEqual([]);
  });

  describe('five and a half hours ahead of UTC', () => {
    readerZone.setTo('Asia/Kolkata');

    test('ticks every ten minutes of the reader\'s clock', () => {
      expect(ticksShown(Period.hour, every(60, millisecondsInMinute, '2023-11-14T21:00:00Z'))).toEqual([
        'Nov 15 02:30', 'Nov 15 02:40', 'Nov 15 02:50', 'Nov 15 03:00', 'Nov 15 03:10', 'Nov 15 03:20'
      ]);
    });

    test('ticks the minutes where no candle starts', () => {
      expect(ticksShown(Period.hour, every(20, 3 * millisecondsInMinute, '2023-11-14T21:00:00Z'))).toEqual([
        'Nov 15 02:30', 'Nov 15 02:40', 'Nov 15 02:50', 'Nov 15 03:00', 'Nov 15 03:10', 'Nov 15 03:20'
      ]);
    });
  });

  describe('five and three quarter hours ahead of UTC', () => {
    readerZone.setTo('Asia/Kathmandu');

    test('ticks the reader\'s tens of minutes, not UTC\'s', () => {
      expect(ticksShown(Period.hour, every(60, millisecondsInMinute, '2023-11-14T21:00:00Z'))).toEqual([
        'Nov 15 02:50', 'Nov 15 03:00', 'Nov 15 03:10', 'Nov 15 03:20', 'Nov 15 03:30', 'Nov 15 03:40'
      ]);
    });
  });

  describe('five hours behind UTC', () => {
    readerZone.setTo('America/New_York');

    test('ticks each pass of the hour that falls back', () => {
      expect(ticksShown(Period.hour, every(60, millisecondsInMinute, '2023-11-05T05:30:00Z'))).toEqual([
        'Nov 5 01:30', 'Nov 5 01:40', 'Nov 5 01:50', 'Nov 5 01:00', 'Nov 5 01:10', 'Nov 5 01:20'
      ]);
    });
  });
});

describe('the day', () => {
  test('has no ticks in an empty window', () => {
    expect(ticksShown(Period.day, [])).toEqual([]);
  });

  describe('five hours behind UTC', () => {
    readerZone.setTo('America/New_York');

    test('ticks every fourth hour of the reader\'s day, on the hour', () => {
      expect(ticksShown(Period.day, every(24, millisecondsInHour, '2023-11-14T21:00:00Z'))).toEqual([
        'Nov 14 16:00', 'Nov 14 20:00', 'Nov 15 00:00', 'Nov 15 04:00', 'Nov 15 08:00', 'Nov 15 12:00'
      ]);
    });

    test('ticks a first time that falls on the hour it keeps', () => {
      expect(ticksShown(Period.day, every(5, millisecondsInHour, '2023-11-15T05:00:00Z')))
        .toEqual(['Nov 15 00:00', 'Nov 15 04:00']);
    });

    test('ticks by the clock across the hour that falls back', () => {
      expect(ticksShown(Period.day, every(8, millisecondsInHour, '2023-11-05T04:00:00Z')))
        .toEqual(['Nov 5 00:00', 'Nov 5 04:00']);
    });
  });

  describe('five and a half hours ahead of UTC', () => {
    readerZone.setTo('Asia/Kolkata');

    test('ticks the reader\'s hours where no candle starts', () => {
      expect(ticksShown(Period.day, every(24, millisecondsInHour, '2023-11-14T21:00:00Z'))).toEqual([
        'Nov 15 04:00', 'Nov 15 08:00', 'Nov 15 12:00', 'Nov 15 16:00', 'Nov 15 20:00', 'Nov 16 00:00'
      ]);
    });
  });

  describe('where the clocks move half an hour', () => {
    readerZone.setTo('Australia/Lord_Howe');

    test('ticks on the hour after the clocks jump forward', () => {
      expect(ticksShown(Period.day, every(8, millisecondsInHour, '2023-09-30T13:30:00Z')))
        .toEqual(['Oct 1 00:00', 'Oct 1 04:00']);
    });

    test('ticks on the hour after the clocks fall back', () => {
      expect(ticksShown(Period.day, every(8, millisecondsInHour, '2023-04-01T13:00:00Z')))
        .toEqual(['Apr 2 00:00', 'Apr 2 04:00']);
    });
  });
});

describe('the week', () => {
  const quarterDay = 6 * millisecondsInHour;

  test('has no ticks in an empty window', () => {
    expect(ticksShown(Period.week, [])).toEqual([]);
  });

  describe('five hours behind UTC', () => {
    readerZone.setTo('America/New_York');

    test('ticks every second midnight of the reader\'s calendar', () => {
      expect(ticksShown(Period.week, every(28, quarterDay, '2023-11-15T00:00:00Z')))
        .toEqual(['Nov 15 00:00', 'Nov 17 00:00', 'Nov 19 00:00', 'Nov 21 00:00']);
    });

    test('ticks a first time that falls on the midnight it keeps', () => {
      expect(ticksShown(Period.week, every(9, quarterDay, '2023-11-15T05:00:00Z')))
        .toEqual(['Nov 15 00:00', 'Nov 17 00:00']);
    });
  });

  describe('five and a half hours ahead of UTC', () => {
    readerZone.setTo('Asia/Kolkata');

    test('ticks the reader\'s midnights where no candle starts', () => {
      expect(ticksShown(Period.week, every(28, quarterDay, '2023-11-15T00:00:00Z')))
        .toEqual(['Nov 17 00:00', 'Nov 19 00:00', 'Nov 21 00:00']);
    });
  });

  describe('where the clocks jump forward at midnight', () => {
    readerZone.setTo('America/Havana');

    test('ticks the start of each day, at midnight again once the jump has passed', () => {
      expect(ticksShown(Period.week, every(28, quarterDay, '2023-03-10T05:00:00Z')))
        .toEqual(['Mar 10 00:00', 'Mar 12 01:00', 'Mar 14 00:00', 'Mar 16 00:00']);
    });
  });
});
