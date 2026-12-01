import {FC, PropsWithChildren} from 'react';
import {Navigate, useLocation, useSearchParams} from 'react-router';
import {maybe, not} from '@ryandur/sand';
import {useHydrated} from '@components';
import {addressQuery} from '@navigation/search-params';

const renamed: ReadonlyMap<string, string> = new Map([['tab', 'gallery-tab']]);

const newNameOf = (name: string): string => maybe(renamed.get(name)).orElse(name);

export const ToRenamedChoices: FC<PropsWithChildren> = ({children}) => {
  const [params] = useSearchParams();
  const {pathname, hash} = useLocation();
  const hydrated = useHydrated();
  const named = [...params];
  const stillChosen = named.filter(([name]) => not(renamed.has(name) && params.has(newNameOf(name))));
  const search = addressQuery.from(new URLSearchParams(stillChosen.map(([name, value]) => [newNameOf(name), value])));
  return hydrated && named.some(([name]) => renamed.has(name))
    ? <Navigate replace to={{pathname, search, hash}}/>
    : children;
};
