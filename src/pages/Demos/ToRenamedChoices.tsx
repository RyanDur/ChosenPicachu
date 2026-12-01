import {FC} from 'react';
import {useRenamedAddress} from '@navigation/search-params';

const renamed: ReadonlyMap<string, string> = new Map([
  ['buckets', 'demos-buckets'],
  ['charts', 'demos-charts'],
  ['pace', 'demos-pace'],
  ['origin', 'demos-origin'],
  ['motion', 'demos-motion'],
  ['world', 'demos-world'],
  ['track', 'demos-track'],
  ['type', 'demos-type'],
  ['style', 'demos-style'],
  ['side', 'demos-side'],
  ['align', 'demos-align'],
  ['enter', 'demos-enter'],
  ['stack', 'demos-stack'],
  ['wears', 'demos-wears'],
  ['parts', 'demos-parts'],
  ['builds', 'demos-builds'],
  ['second-position', 'demos-second-position'],
  ['parent-position', 'demos-parent-position'],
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
