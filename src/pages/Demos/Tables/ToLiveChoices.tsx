import {FC} from 'react';
import {maybe, nothing} from '@ryandur/sand';
import {useSearchParamsOnceHydrated, useSearchReplaced} from '@navigation/search-params';
import {retiredChoices} from './retired-choices';

export const ToLiveChoices: FC = () => {
  const [shown] = useSearchParamsOnceHydrated();
  const retired = [...shown.keys()].some(retiredChoices.named);
  useSearchReplaced(retired ? maybe(retiredChoices.searchWithout(shown)) : nothing());
  return null;
};
