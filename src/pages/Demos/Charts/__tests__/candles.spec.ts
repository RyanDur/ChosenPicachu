import {candles, Period} from '../../Market';
import {candleShapes} from '../Candles/candle-shapes';

describe('bucketTrades', () => {
  test('no trades bucket to no candles', () => {
    expect(candles.bucketTrades([], 5000)).toEqual([]);
  });

  test('trades in one bucket carry open high low close and summed volume', () => {
    const bucketed = candles.bucketTrades([
      {id: 1, price: 50001, tradedAt: 1700000000000, size: 0.01, takerSide: 'sell'},
      {id: 2, price: 50003, tradedAt: 1700000001000, size: 0.02, takerSide: 'sell'},
      {id: 3, price: 50000, tradedAt: 1700000002000, size: 0.01, takerSide: 'sell'},
      {id: 4, price: 50002, tradedAt: 1700000003000, size: 0.01, takerSide: 'sell'}
    ], 5000);

    expect(bucketed).toEqual([{
      openedAt: 1700000000000,
      open: 50001,
      high: 50003,
      low: 50000,
      close: 50002,
      volume: 0.05
    }]);
  });

  test('a bucket boundary starts the next candle', () => {
    const bucketed = candles.bucketTrades([
      {id: 1, price: 50001, tradedAt: 1700000004999, size: 0.01, takerSide: 'sell'},
      {id: 2, price: 50002, tradedAt: 1700000005000, size: 0.02, takerSide: 'buy'}
    ], 5000);

    expect(bucketed).toEqual([
      {openedAt: 1700000000000, open: 50001, high: 50001, low: 50001, close: 50001, volume: 0.01},
      {openedAt: 1700000005000, open: 50002, high: 50002, low: 50002, close: 50002, volume: 0.02}
    ]);
  });
});

describe('mergeLive', () => {
  const candleAt = (openedAt: number, close: number) =>
    ({openedAt, open: close, high: close, low: close, close, volume: 1});

  test('streamed buckets replace the seed from their first minute on', () => {
    const seed = [candleAt(0, 50001), candleAt(60000, 50002), candleAt(120000, 50003)];
    const streamed = [candleAt(120000, 50009), candleAt(180000, 50010)];

    expect(candles.mergeLive(seed, streamed, Period.hour)).toEqual([
      candleAt(0, 50001),
      candleAt(60000, 50002),
      candleAt(120000, 50009),
      candleAt(180000, 50010)
    ]);
  });

  test('the hour chart keeps only the last hour of candles', () => {
    const seed = Array.from({length: 70}, (_, index) => candleAt(index * 60000, 50000 + index));

    expect(candles.mergeLive(seed, [], Period.hour)).toHaveLength(60);
    expect(candles.mergeLive(seed, [], Period.hour)[0]).toEqual(candleAt(10 * 60000, 50010));
  });

  test('the candles from before a gap drop off', () => {
    const beforeTheGap = Array.from({length: 30}, (_, index) => candleAt(index * 60000, 50000));
    const afterTheGap = Array.from({length: 30}, (_, index) => candleAt((8 * 60 + index) * 60000, 50100));

    expect(candles.mergeLive(beforeTheGap, afterTheGap, Period.hour)).toEqual(afterTheGap);
  });
});

describe('candleShapes', () => {
  test('a candle that closed under its open is drawn down', () => {
    const [down] = candleShapes.drawn([
      {openedAt: 0, open: 50002, high: 50003, low: 50000, close: 50001, volume: 1}
    ], 100, 40, 60000);

    expect(down.direction).toBe('down');
  });

  test('a candle that closed above its open is drawn up', () => {
    const [up] = candleShapes.drawn([
      {openedAt: 0, open: 50001, high: 50003, low: 50000, close: 50002, volume: 1}
    ], 100, 40, 60000);

    expect(up.direction).toBe('up');
  });

  test('a flat candle keeps a visible body of one pixel', () => {
    const [flat] = candleShapes.drawn([
      {openedAt: 0, open: 50001, high: 50003, low: 50000, close: 50001, volume: 1}
    ], 100, 40, 60000);

    expect(flat.bodyHeight).toBe(1);
  });
});
