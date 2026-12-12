import {Candle, Period, periods} from '../../Market';
import {madeUpFeed} from '../OpenASocket/made-up-feed';
import {thePast} from '../JoinThePast/the-past';

const nineMessagesArrived = 9;

const fetchedBefore = (bucketsBefore: number): Candle => ({
  openedAt: madeUpFeed.opening - bucketsBefore * periods.bucketMilliseconds[Period.hour],
  open: 100, high: 101, low: 99, close: 100, volume: 1
});

describe('the join of the past to the live trades', () => {
  test('a fetched candle older than the hour is neither drawn nor called dropped', () => {
    const olderThanTheHour = fetchedBefore(62);

    expect(thePast.joined([olderThanTheHour], nineMessagesArrived, 'async-result').minutes.map(({candle}) => candle))
      .not.toContain(olderThanTheHour);
  });

  test('counts only the fetched candles the drawing keeps', () => {
    const tenMinutesBefore = Array.from({length: 10}, (_, minute) => fetchedBefore(10 - minute));

    expect(thePast.joined(tenMinutesBefore, nineMessagesArrived, 'async-result').fetchedCount).toBe(4);
  });
});
