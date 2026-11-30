import {useHref, useLocation} from 'react-router';
import {maybe, Maybe, nothing} from '@ryandur/sand';
import {useEnvironment} from '@environment';
import {useHydrated} from '@components';

export const useDeskLink = (): Maybe<string> => {
  const {origin} = useEnvironment();
  const {pathname, search} = useLocation();
  const here = useHref({pathname, search});
  return useHydrated() ? maybe(origin).map(site => `${site}${here}`) : nothing();
};
