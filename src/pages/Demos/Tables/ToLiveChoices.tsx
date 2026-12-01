import {FC} from 'react';
import {Navigate, useLocation, useSearchParams} from 'react-router';
import {useHydrated} from '@components';
import {retiredChoices} from './retired-choices';

export const ToLiveChoices: FC = () => {
  const [params] = useSearchParams();
  const {pathname, hash} = useLocation();
  const hydrated = useHydrated();
  return hydrated && [...params.keys()].some(retiredChoices.named) &&
    <Navigate replace to={{pathname, search: retiredChoices.searchWithout(params), hash}}/>;
};
