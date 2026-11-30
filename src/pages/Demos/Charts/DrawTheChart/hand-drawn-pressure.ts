import {PressureBucket, PressureShape, pressureShapes} from '../Pressure';
import {MadeUpBucket, madeUpBuckets} from './made-up-buckets';

const width = 240;
const height = 104;
const oneBucket = 1;

export type PressureDrawing = {
  buckets: readonly MadeUpBucket[];
  pressures: readonly PressureBucket[];
  bars: readonly PressureShape[];
  peak: number;
};

const asPressure = ({bought, sold}: MadeUpBucket, at: number): PressureBucket =>
  ({openedAt: at * oneBucket, bought, sold});

const ofBuckets = (count: number): PressureDrawing => {
  const buckets = madeUpBuckets.slice(0, count);
  const pressures = buckets.map(asPressure);
  return {
    buckets,
    pressures,
    bars: pressureShapes.drawn(pressures, width, height, oneBucket),
    peak: pressureShapes.heaviestSide(pressures)
  };
};

export const handDrawnPressure = {width, height, ofBuckets};
