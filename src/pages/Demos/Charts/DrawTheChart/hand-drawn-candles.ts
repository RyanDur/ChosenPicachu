import {Candle} from '../../Market';
import {CandleShape, candleShapes, VolumeShape} from '../Candles';
import {MadeUpBucket, madeUpBuckets} from './made-up-buckets';

const width = 240;
const height = 80;
const volumeHeight = 24;
const oneBucket = 1;

export type CandlesDrawing = {
  buckets: readonly MadeUpBucket[];
  candles: readonly Candle[];
  bodies: readonly CandleShape[];
  volumes: readonly VolumeShape[];
  highest: number;
  lowest: number;
};

const asCandle = ({open, high, low, close, bought, sold}: MadeUpBucket, at: number): Candle =>
  ({openedAt: at * oneBucket, open, high, low, close, volume: bought + sold});

const ofBuckets = (count: number): CandlesDrawing => {
  const buckets = madeUpBuckets.slice(0, count);
  const candles = buckets.map(asCandle);
  return {
    buckets,
    candles,
    bodies: candleShapes.drawn(candles, width, height, oneBucket),
    volumes: candleShapes.volumes(candles, width, volumeHeight, oneBucket),
    highest: Math.max(...buckets.map(bucket => bucket.high)),
    lowest: Math.min(...buckets.map(bucket => bucket.low))
  };
};

export const handDrawnCandles = {width, height, volumeHeight, ofBuckets};
