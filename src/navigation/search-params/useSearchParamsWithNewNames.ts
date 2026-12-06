import {useContext, useMemo} from 'react';
import {useSearchParams} from 'react-router';
import {renamedNames} from './renamed-names';

export const useSearchParamsWithNewNames = (): URLSearchParams => {
  const [searchParams] = useSearchParams();
  const renamed = useContext(renamedNames.OldToNew);
  return useMemo(() => renamedNames.appliedTo(searchParams, renamed), [searchParams, renamed]);
};
