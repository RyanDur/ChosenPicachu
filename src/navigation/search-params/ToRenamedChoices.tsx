import {FC} from 'react';
import {Navigate, useLocation, useSearchParams} from 'react-router';
import {maybe} from '@ryandur/sand';
import {useHydrated} from '@components';
import {addressQuery} from './address-query';

type Renamed = ReadonlyMap<string, string>;

const newNameOf = (renamed: Renamed, name: string): string => maybe(renamed.get(name)).orElse(name);

export const ToRenamedChoices: FC<{renamed: Renamed}> = ({renamed}) => {
  const [params] = useSearchParams();
  const {pathname, hash} = useLocation();
  const hydrated = useHydrated();
  const named = [...params];
  const search = addressQuery.from(
    new URLSearchParams(named.map(([name, value]) => [newNameOf(renamed, name), value])));
  return hydrated && named.some(([name]) => renamed.has(name)) &&
    <Navigate replace to={{pathname, search, hash}}/>;
};
