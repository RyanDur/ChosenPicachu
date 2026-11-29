import {useSearchParamsObject} from '@navigation/search-params';
import {boundedNumberParam} from '@navigation/search-params/bounded';
import {Drawing, handDrawn} from './hand-drawn';

type Buckets = {
  drawing: Drawing;
  addTheNextBucket: () => void;
  startAgain: () => void;
};

export const useBuckets = (): Buckets => {
  const {buckets, updateSearchParams, removeSearchParams} = useSearchParamsObject(
    {buckets: boundedNumberParam(handDrawn.fewest, handDrawn.most)},
    {buckets: handDrawn.fewest});
  return {
    drawing: handDrawn.ofBuckets(buckets),
    addTheNextBucket: () => updateSearchParams({buckets: Math.min(buckets + 1, handDrawn.most)}),
    startAgain: () => removeSearchParams(['buckets'])
  };
};
