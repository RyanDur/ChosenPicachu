import {not} from '@ryandur/sand';
import {useSearchParamsObject} from '@navigation/search-params';
import {boundedNumberParam} from '@navigation/search-params/bounded';
import {Drawing, handDrawn} from './hand-drawn';

type Buckets = {
  drawing: Drawing;
  allDrawn: boolean;
  addTheNextBucket: () => void;
  startAgain: () => void;
};

export const useBuckets = (): Buckets => {
  const {buckets, updateSearchParams, removeSearchParams} = useSearchParamsObject(
    {buckets: boundedNumberParam(handDrawn.fewest, handDrawn.most)},
    {buckets: handDrawn.fewest});
  const allDrawn = buckets === handDrawn.most;
  return {
    drawing: handDrawn.ofBuckets(buckets),
    allDrawn,
    addTheNextBucket: () => {
      if (not(allDrawn)) updateSearchParams({buckets: buckets + 1});
    },
    startAgain: () => removeSearchParams(['buckets'])
  };
};
