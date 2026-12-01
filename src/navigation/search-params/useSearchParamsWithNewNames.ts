import {useContext} from 'react';
import {useSearchParams} from 'react-router';
import {renamedNames} from './renamed-names';

export const useSearchParamsWithNewNames = (): URLSearchParams => {
  const [searchParams] = useSearchParams();
  return renamedNames.appliedTo(searchParams, useContext(renamedNames.OldToNew));
};
