import {FC} from 'react';
import {Navigate, useLocation, useSearchParams} from 'react-router';
import {useHydrated} from '@components';
import {readerSettings} from '../ReaderSettings';
import {Tutorial, tableTutorials} from './tutorial-pages';

export const ToItsOwnAddress: FC<{tutorial: Tutorial}> = ({tutorial}) => {
  const {pathname} = useLocation();
  const [params] = useSearchParams();
  const own = tableTutorials.addressOf(tutorial);
  return useHydrated() && pathname !== own &&
    <Navigate replace to={{pathname: own, search: readerSettings.keptFrom(params).toString()}}/>;
};
