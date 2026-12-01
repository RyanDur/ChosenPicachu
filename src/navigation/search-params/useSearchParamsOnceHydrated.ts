import {SetURLSearchParams} from 'react-router';
import {useHydrated} from '@components';
import {useSearchParamsWithNewNames} from './useSearchParamsWithNewNames';

const noSearch = new URLSearchParams();

// a page drawn at build time holds no search, so the dials apply once the script has taken the page over
export const useSearchParamsOnceHydrated = (): [URLSearchParams, SetURLSearchParams] => {
  const [searchParams, setSearchParams] = useSearchParamsWithNewNames();
  return [useHydrated() ? searchParams : noSearch, setSearchParams];
};
