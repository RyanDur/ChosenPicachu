import {useSearchParams} from 'react-router';
import {useHydration} from '@components';
import {addressQuery} from './addressQuery';
import {RenamedNames, renamedNames} from './renamedNames';
import {useSearchReplacement} from './useSearchReplacement';

export const useRenamedAddress = (renamed: RenamedNames): boolean => {
  const [written] = useSearchParams();
  const renaming = useHydration() && renamedNames.foundIn(written, renamed);
  useSearchReplacement(renaming, addressQuery.fromParams(renamedNames.appliedTo(written, renamed)));
  return renaming;
};
