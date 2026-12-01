import {FC} from 'react';
import {useSearchParamsOnceHydrated, useSearchReplaced} from '@navigation/search-params';
import {Retiring} from './retiring';

export const ToLiveChoices: FC<{retired: Retiring}> = ({retired}) => {
  const shown = useSearchParamsOnceHydrated();
  useSearchReplaced([...shown.keys()].some(retired.named), retired.searchWithout(shown));
  return null;
};
