import {useSearchParamsOnceHydrated, useSearchReplaced} from '@navigation/search-params';
import {Retiring} from './retiring';

export const useLiveChoices = (retired: Retiring, staying = true): void => {
  const shown = useSearchParamsOnceHydrated();
  useSearchReplaced(staying && [...shown.keys()].some(retired.named), retired.searchWithout(shown));
};
