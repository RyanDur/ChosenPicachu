import {useContext} from 'react';
import {SetURLSearchParams, useSearchParams} from 'react-router';
import {useHydrated} from '@components';
import {renamedNames} from './renamed-names';

const noSearch = new URLSearchParams();

// a page drawn at build time holds no search, so the dials apply once the script has taken the page over
export const useSearchParamsOnceHydrated = (): [URLSearchParams, SetURLSearchParams] => {
  const [searchParams, setSearchParams] = useSearchParams();
  const renamed = useContext(renamedNames.OldToNew);
  return [useHydrated() ? renamedNames.appliedTo(searchParams, renamed) : noSearch, setSearchParams];
};
