import {FC} from 'react';
import {Navigate, useLocation, useSearchParams} from 'react-router';
import {useHydrated} from '@components';
import {addressQuery} from '@navigation/search-params';
import {readerSettings} from '../ReaderSettings';
import {tableTutorials} from './tutorial-pages';

export const ToItsOwnAddress: FC = () => {
  const {pathname, hash} = useLocation();
  const [params] = useSearchParams();
  const hydrated = useHydrated();
  return tableTutorials.movedTo(pathname, hash).map(tableTutorials.addressOf).either(
    own => hydrated && pathname !== own &&
      <Navigate replace to={{pathname: own, search: addressQuery.from(readerSettings.keptFrom(params)), hash}}/>,
    () => null);
};
