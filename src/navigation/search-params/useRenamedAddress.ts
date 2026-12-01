import {maybe, not, nothing} from '@ryandur/sand';
import {addressQuery} from './address-query';
import {useSearchParamsOnceHydrated} from './useSearchParamsOnceHydrated';
import {useSearchReplaced} from './useSearchReplaced';

export const useRenamedAddress = (renamed: ReadonlyMap<string, string>): boolean => {
  const [shown] = useSearchParamsOnceHydrated();
  const newNameOf = (name: string): string => maybe(renamed.get(name)).orElse(name);
  const named = [...shown];
  const renaming = named.some(([name]) => renamed.has(name));
  const stillChosen = named.filter(([name]) => not(renamed.has(name) && shown.has(newNameOf(name))));
  const search = addressQuery.from(new URLSearchParams(stillChosen.map(([name, value]) => [newNameOf(name), value])));
  useSearchReplaced(renaming ? maybe(search) : nothing());
  return renaming;
};
