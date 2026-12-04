import {PressureBucket, PressureShape, pressureShapes} from '../Pressure';
import {MadeUpBucket, madeUpBuckets} from './made-up-buckets';

const width = 240;
const height = 104;
const oneBucket = 1;

export type PressureDrawing = {
  pressures: readonly PressureBucket[];
  bars: readonly PressureShape[];
  peak: number;
};

const asPressure = ({bought, sold}: MadeUpBucket, at: number): PressureBucket =>
  ({openedAt: at * oneBucket, bought, sold});

const ofPressures = (pressures: readonly PressureBucket[], bucketMilliseconds: number): PressureDrawing => ({
  pressures,
  bars: pressureShapes.drawn(pressures, width, height, bucketMilliseconds),
  peak: pressureShapes.heaviestSide(pressures)
});

const ofBuckets = (count: number): PressureDrawing =>
  ofPressures(madeUpBuckets.slice(0, count).map(asPressure), oneBucket);

export const handDrawnPressure = {width, height, ofPressures, ofBuckets};
