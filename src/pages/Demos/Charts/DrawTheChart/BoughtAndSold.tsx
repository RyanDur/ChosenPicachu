import {FC} from 'react';
import {MadeUpBucket} from './made-up-buckets';
import {useBuckets} from './useBuckets';

const bucketNumbers = ({bought, sold}: MadeUpBucket): string => `${bought} ${sold}`;

export const BoughtAndSold: FC = () =>
  <p className="caption monospaced">bought, sold: {useBuckets().buckets.map(bucketNumbers).join(' | ')}</p>;
