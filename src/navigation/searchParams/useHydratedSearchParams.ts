import {useHydration} from '@components';
import {useRenamedSearchParams} from './useRenamedSearchParams';

const noSearch = new URLSearchParams();

// a page drawn at build time holds no search
export const useHydratedSearchParams = (): URLSearchParams => {
  const searchParams = useRenamedSearchParams();
  return useHydration() ? searchParams : noSearch;
};
