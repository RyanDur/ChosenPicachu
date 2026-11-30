import {FC} from 'react';
import {Navigate, useLocation, useSearchParams} from 'react-router';
import {useHydrated} from '@components';
import {addressQuery} from './address-query';

export const ToAddressWithout: FC<{names: readonly string[]}> = ({names}) => {
  const [params] = useSearchParams();
  const {pathname, hash} = useLocation();
  const hydrated = useHydrated();
  const named = [...params];
  const search = addressQuery.from(new URLSearchParams(named.filter(([name]) => !names.includes(name))));
  return hydrated && named.some(([name]) => names.includes(name)) &&
    <Navigate replace to={{pathname, search, hash}}/>;
};
