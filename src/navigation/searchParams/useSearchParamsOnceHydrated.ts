import {useHydration} from '@components';
import {useSearchParamsWithNewNames} from './useSearchParamsWithNewNames';

const noSearch = new URLSearchParams();

// a page drawn at build time holds no search
export const useSearchParamsOnceHydrated = (): URLSearchParams => {
  const searchParams = useSearchParamsWithNewNames();
  return useHydration() ? searchParams : noSearch;
};
