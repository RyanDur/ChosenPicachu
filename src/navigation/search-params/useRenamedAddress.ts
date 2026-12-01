import {Path, useLocation} from 'react-router';
import {maybe, Maybe, not, nothing} from '@ryandur/sand';
import {addressQuery} from './address-query';
import {useSearchParamsOnceHydrated} from './useSearchParamsOnceHydrated';

export const useRenamedAddress = (renamed: ReadonlyMap<string, string>): Maybe<Path> => {
  const [shown] = useSearchParamsOnceHydrated();
  const {pathname, hash} = useLocation();
  const newNameOf = (name: string): string => maybe(renamed.get(name)).orElse(name);
  const named = [...shown];
  if (not(named.some(([name]) => renamed.has(name)))) return nothing();
  const stillChosen = named.filter(([name]) => not(renamed.has(name) && shown.has(newNameOf(name))));
  const search = addressQuery.from(new URLSearchParams(stillChosen.map(([name, value]) => [newNameOf(name), value])));
  return maybe({pathname, search, hash});
};
