import {useContext} from 'react';
import {SetURLSearchParams, useSearchParams} from 'react-router';
import {renamedNames} from './renamed-names';

export const useSearchParamsWithNewNames = (): [URLSearchParams, SetURLSearchParams] => {
  const [searchParams, setSearchParams] = useSearchParams();
  return [renamedNames.appliedTo(searchParams, useContext(renamedNames.OldToNew)), setSearchParams];
};
