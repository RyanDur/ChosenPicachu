import {useSearchParamsOnceHydrated, useSearchReplaced} from '@navigation/search-params';
import {Retiring} from './retiring';

export const useLiveChoices = (retired: Retiring, dropping = true): void => {
  const shown = useSearchParamsOnceHydrated();
  useSearchReplaced(dropping && [...shown.keys()].some(retired.named), retired.searchWithout(shown));
};
