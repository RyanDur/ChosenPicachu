import {useSearchParams} from 'react-router';
import {useHydrated} from '@components';
import {addressQuery} from './addressQuery';
import {renamedNames} from './renamedNames';
import {useSearchReplaced} from './useSearchReplaced';

export const useRenamedAddress = (renamed: ReadonlyMap<string, string>): boolean => {
  const [written] = useSearchParams();
  const renaming = useHydrated() && renamedNames.foundIn(written, renamed);
  useSearchReplaced(renaming, addressQuery.fromParams(renamedNames.appliedTo(written, renamed)));
  return renaming;
};
