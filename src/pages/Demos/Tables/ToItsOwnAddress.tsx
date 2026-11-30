import {FC} from 'react';
import {Navigate, useLocation} from 'react-router';
import {useHydrated} from '@components';
import {tableTutorials} from './tutorial-pages';

export const ToItsOwnAddress: FC = () => {
  const {pathname, search, hash} = useLocation();
  const hydrated = useHydrated();
  return tableTutorials.movedTo(pathname, hash).map(tableTutorials.addressOf).either(
    own => hydrated && pathname !== own &&
      <Navigate replace to={{pathname: own, search, hash}}/>,
    () => null);
};
