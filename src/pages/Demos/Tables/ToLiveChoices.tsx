import {FC} from 'react';
import {useSearchParamsOnceHydrated, useSearchReplaced} from '@navigation/search-params';
import {retiredChoices} from './retired-choices';

export const ToLiveChoices: FC = () => {
  const [shown] = useSearchParamsOnceHydrated();
  useSearchReplaced([...shown.keys()].some(retiredChoices.named), retiredChoices.searchWithout(shown));
  return null;
};
