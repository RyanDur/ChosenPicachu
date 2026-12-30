import {not} from '@ryandur/sand';
import {useDecodedSearchParams} from '@navigation/searchParams';
import {bounded} from '@navigation/searchParams/bounded';
import {
  Drawing, handDrawn, CandlesDrawing, handDrawnCandles, handDrawnPressure, PressureDrawing, handDrawnPie, PieDrawing,
  MadeUpBucket, madeUpBuckets
} from './drawings';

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
  const {'demos-buckets': bucketsDrawn, keep, without} = useDecodedSearchParams(
    {'demos-buckets': bounded.addressNumber(handDrawn.fewest, handDrawn.most)},
    {'demos-buckets': handDrawn.fewest});
  const allDrawn = bucketsDrawn === handDrawn.most;
  return {
    buckets: madeUpBuckets.slice(0, bucketsDrawn),
    drawing: handDrawn.ofBuckets(bucketsDrawn),
    candles: handDrawnCandles.ofBuckets(bucketsDrawn),
    pressure: handDrawnPressure.ofBuckets(bucketsDrawn),
    pie: handDrawnPie.ofBuckets(bucketsDrawn),
    allDrawn,
    addTheNextBucket: () => {
      if (not(allDrawn)) keep({'demos-buckets': bucketsDrawn + 1});
    },
    startAgain: () => without(['demos-buckets'])
  };
};
