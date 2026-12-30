import {Candle} from '@components/market/candles';
import {CandleShape, candleShapes, VolumeShape} from '../../Candles';
import {MadeUpBucket, madeUpBuckets} from './madeUpBuckets';

const width = 240;
const height = 80;
const volumeHeight = 24;
const oneBucket = 1;

export type CandlesDrawing = {
  candles: readonly Candle[];
  bodies: readonly CandleShape[];
  volumes: readonly VolumeShape[];
  highest: number;
  lowest: number;
};

const asCandle = ({open, high, low, close, bought, sold}: MadeUpBucket, at: number): Candle =>
  ({openedAt: at * oneBucket, open, high, low, close, volume: bought + sold});

const of = (candles: readonly Candle[], bucketMilliseconds: number): CandlesDrawing => ({
  candles,
  bodies: candleShapes.drawn(candles, width, height, bucketMilliseconds),
  volumes: candleShapes.volumes(candles, width, volumeHeight, bucketMilliseconds),
  highest: Math.max(...candles.map(candle => candle.high)),
  lowest: Math.min(...candles.map(candle => candle.low))
});

const ofBuckets = (count: number): CandlesDrawing => of(madeUpBuckets.slice(0, count).map(asCandle), oneBucket);

export const handDrawnCandles = {width, height, volumeHeight, of, ofBuckets};
