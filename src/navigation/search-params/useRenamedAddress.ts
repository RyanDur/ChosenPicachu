import {addressQuery} from './address-query';
import {renamedNames} from './renamed-names';
import {useSearchParamsOnceHydrated} from './useSearchParamsOnceHydrated';
import {useSearchReplaced} from './useSearchReplaced';

export const useRenamedAddress = (renamed: ReadonlyMap<string, string>): boolean => {
  const [shown] = useSearchParamsOnceHydrated();
  const renaming = renamedNames.holdsAnOldName(shown, renamed);
  useSearchReplaced(renaming, addressQuery.from(renamedNames.withNewNames(shown, renamed)));
  return renaming;
};
