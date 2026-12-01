import {FC} from 'react';
import {useRenamedAddress} from '@navigation/search-params';

const renamed: ReadonlyMap<string, string> = new Map([
  ['buckets', 'demos-buckets'],
  ['charts', 'demos-charts']
]);

export const ToRenamedChoices: FC = () => {
  useRenamedAddress(renamed);
  return null;
};
