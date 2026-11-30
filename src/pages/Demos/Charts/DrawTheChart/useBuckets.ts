import {not} from '@ryandur/sand';
import {useSearchParamsObject} from '@navigation/search-params';
import {boundedNumberParam} from '@navigation/search-params/bounded';
import {Drawing, handDrawn} from './hand-drawn';
import {CandlesDrawing, handDrawnCandles} from './hand-drawn-candles';
import {handDrawnPressure, PressureDrawing} from './hand-drawn-pressure';
import {handDrawnPie, PieDrawing} from './hand-drawn-pie';
import {MadeUpBucket, madeUpBuckets} from './made-up-buckets';

type Buckets = {
  buckets: readonly MadeUpBucket[];
  drawing: Drawing;
  candles: CandlesDrawing;
  pressure: PressureDrawing;
  pie: PieDrawing;
  allDrawn: boolean;
  addTheNextBucket: () => void;
  startAgain: () => void;
};

export const useBuckets = (): Buckets => {
  const {buckets: bucketsDrawn, updateSearchParams, removeSearchParams} = useSearchParamsObject(
    {buckets: boundedNumberParam(handDrawn.fewest, handDrawn.most)},
    {buckets: handDrawn.fewest});
  const allDrawn = bucketsDrawn === handDrawn.most;
  return {
    buckets: madeUpBuckets.slice(0, bucketsDrawn),
    drawing: handDrawn.ofBuckets(bucketsDrawn),
    candles: handDrawnCandles.ofBuckets(bucketsDrawn),
    pressure: handDrawnPressure.ofBuckets(bucketsDrawn),
    pie: handDrawnPie.ofBuckets(bucketsDrawn),
    allDrawn,
    addTheNextBucket: () => {
      if (not(allDrawn)) updateSearchParams({buckets: bucketsDrawn + 1});
    },
    startAgain: () => removeSearchParams(['buckets'])
  };
};
