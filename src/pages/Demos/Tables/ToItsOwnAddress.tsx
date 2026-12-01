import {FC} from 'react';
import {Navigate, useLocation} from 'react-router';
import {maybe} from '@ryandur/sand';
import {useHydrated} from '@components';
import {addressQuery, useSearchParamsOnceHydrated} from '@navigation/search-params';
import {useLiveChoices} from '../useLiveChoices';
import {retiredChoices} from './retired-choices';
import {tableTutorials} from './tutorial-pages';

export const ToItsOwnAddress: FC = () => {
  const {pathname, hash} = useLocation();
  const shown = useSearchParamsOnceHydrated();
  const hydrated = useHydrated();
  const moved = tableTutorials.movedTo(pathname, hash).map(tableTutorials.addressOf)
    .mBind(own => maybe(pathname === own ? undefined : own));
  useLiveChoices(retiredChoices, moved.isNothing);
  return moved.either(
    own => hydrated && <Navigate replace to={{pathname: own, search: addressQuery.from(shown), hash}}/>,
    () => null);
};
