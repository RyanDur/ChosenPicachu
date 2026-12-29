import {FC} from 'react';
import {MadeUpBucket} from './madeUpBuckets';
import {useBuckets} from './useBuckets';

const bucketNumbers = ({bought, sold}: MadeUpBucket): string => `${bought} ${sold}`;

export const BucketCountsCaption: FC = () =>
  <p className="caption monospaced">bought, sold: {useBuckets().buckets.map(bucketNumbers).join(' | ')}</p>;
