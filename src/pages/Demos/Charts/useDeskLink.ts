import {useHref, useLocation} from 'react-router';
import {maybe, Maybe, nothing} from '@ryandur/sand';
import {useEnvironment} from '@environment';
import {useHydrated} from '@components';
import {addressQuery, useSearchParamsOnceHydrated} from '@navigation/search-params';

export const useDeskLink = (): Maybe<string> => {
  const {origin} = useEnvironment();
  const {pathname} = useLocation();
  const here = useHref({pathname, search: addressQuery.from(useSearchParamsOnceHydrated())});
  return useHydrated() ? maybe(origin).map(site => `${site}${here}`) : nothing();
};
