import {not} from '@ryandur/sand';
import {useDecodedSearchParams} from '@navigation/searchParams';
import {boundedNumber} from '@navigation/searchParams/boundedNumber';
import {
  LineDrawing, handDrawnLine, CandlesDrawing, handDrawnCandles, handDrawnPressure, PressureDrawing, handDrawnPie,
  PieDrawing, MadeUpBucket, madeUpBuckets
} from '../drawings';

type Buckets = {
  buckets: readonly MadeUpBucket[];
  line: LineDrawing;
  candles: CandlesDrawing;
  pressure: PressureDrawing;
  pie: PieDrawing;
  allDrawn: boolean;
  addTheNextBucket: () => void;
  startAgain: () => void;
};

export const useBuckets = (): Buckets => {
  const {'demos-buckets': bucketsDrawn, keep, without} = useDecodedSearchParams(
    {'demos-buckets': boundedNumber.between(handDrawnLine.fewest, handDrawnLine.most)},
    {'demos-buckets': handDrawnLine.fewest});
  const allDrawn = bucketsDrawn === handDrawnLine.most;
  return {
    buckets: madeUpBuckets.slice(0, bucketsDrawn),
    line: handDrawnLine.ofBuckets(bucketsDrawn),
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
