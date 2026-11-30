import {FC} from 'react';
import {MadeUpBucket} from './made-up-buckets';

const bucketNumbers = ({bought, sold}: MadeUpBucket): string => `${bought} ${sold}`;

export const BoughtAndSold: FC<{buckets: readonly MadeUpBucket[]}> = ({buckets}) =>
  <p className="caption monospaced">bought, sold: {buckets.map(bucketNumbers).join(' | ')}</p>;
