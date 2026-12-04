import {FC} from 'react';
import {Navigate, useLocation} from 'react-router';
import {maybe} from '@ryandur/sand';
import {useHydrated} from '@components';
import {addressQuery, useSearchParamsOnceHydrated} from '@navigation/search-params';
import {useLiveChoices} from '../useLiveChoices';
import {retiredChoices} from './retired-choices';
import {tableTutorials} from './tutorial-pages';
import type {Tutorial} from './tutorial-pages';

export const ToItsOwnAddress: FC = () => {
  const {pathname, hash} = useLocation();
  const shown = useSearchParamsOnceHydrated();
  const hydrated = useHydrated();
  const kept = tableTutorials.fragmentKept(hash);
  const arrived = (tutorial: Tutorial): boolean => pathname === tableTutorials.addressOf(tutorial) && kept === hash;
  const moved = tableTutorials.movedTo(pathname, hash)
    .mBind(tutorial => maybe(arrived(tutorial) ? undefined : tutorial));
  useLiveChoices(retiredChoices, moved.isNothing);
  return moved.either(
    tutorial => hydrated && <Navigate replace to={{
      pathname: tableTutorials.addressOf(tutorial),
      search: addressQuery.from(shown),
      hash: kept
    }}/>,
    () => null);
};
