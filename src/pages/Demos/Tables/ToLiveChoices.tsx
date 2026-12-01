import {FC} from 'react';
import {Navigate, useLocation, useSearchParams} from 'react-router';
import {not} from '@ryandur/sand';
import {useHydrated} from '@components';
import {addressQuery} from '@navigation/search-params';
import {retiredChoices} from './retired-choices';

export const ToLiveChoices: FC = () => {
  const [params] = useSearchParams();
  const {pathname, hash} = useLocation();
  const hydrated = useHydrated();
  const named = [...params];
  const search = addressQuery.from(new URLSearchParams(named.filter(([name]) => not(retiredChoices.has(name)))));
  return hydrated && named.some(([name]) => retiredChoices.has(name)) &&
    <Navigate replace to={{pathname, search, hash}}/>;
};
