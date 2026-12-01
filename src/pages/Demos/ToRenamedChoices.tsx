import {FC} from 'react';
import {useRenamedAddress} from '@navigation/search-params';

const renamed: ReadonlyMap<string, string> = new Map([
  ['buckets', 'demos-buckets'],
  ['charts', 'demos-charts'],
  ['clearfix', 'demos-clearfix'],
  ['card-one-z', 'demos-card-one-z'],
  ['banner-from', 'demos-banner-from'],
  ['pile', 'demos-pile'],
  ['lines', 'demos-lines'],
  ['raised', 'demos-raised'],
  ['nesting', 'demos-nesting'],
  ['banner', 'demos-banner'],
  ['menu', 'demos-menu'],
  ['list-at', 'demos-list-at'],
  ['opens-with', 'demos-opens-with']
]);

export const ToRenamedChoices: FC = () => {
  useRenamedAddress(renamed);
  return null;
};
