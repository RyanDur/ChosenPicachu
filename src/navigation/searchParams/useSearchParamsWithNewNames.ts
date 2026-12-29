import {useMemo} from 'react';
import {useSearchParams} from 'react-router';
import {renamedNames} from './renamedNames';
import {useRenamedNames} from './useRenamedNames';

export const useSearchParamsWithNewNames = (): URLSearchParams => {
  const [searchParams] = useSearchParams();
  const renamed = useRenamedNames();
  return useMemo(() => renamedNames.appliedTo(searchParams, renamed), [searchParams, renamed]);
};
