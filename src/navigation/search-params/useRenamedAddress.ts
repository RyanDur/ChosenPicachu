import {addressQuery} from './address-query';
import {renamedNames} from './renamed-names';
import {useSearchParamsOnceHydrated} from './useSearchParamsOnceHydrated';
import {useSearchReplaced} from './useSearchReplaced';

export const useRenamedAddress = (renamed: ReadonlyMap<string, string>): boolean => {
  const [shown] = useSearchParamsOnceHydrated();
  const renaming = renamedNames.foundIn(shown, renamed);
  useSearchReplaced(renaming, addressQuery.from(renamedNames.appliedTo(shown, renamed)));
  return renaming;
};
