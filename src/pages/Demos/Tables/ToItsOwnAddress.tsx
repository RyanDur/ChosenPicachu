import {FC} from 'react';
import {Navigate, useLocation, useSearchParams} from 'react-router';
import {useHydrated} from '@components';
import {readerSettings} from '../ReaderSettings';
import {tableTutorials} from './tutorial-pages';
import {useShownTutorial} from './useShownTutorial';

export const ToItsOwnAddress: FC = () => {
  const {pathname} = useLocation();
  const [params] = useSearchParams();
  const hydrated = useHydrated();
  return useShownTutorial().map(tableTutorials.addressOf).either(
    own => hydrated && pathname !== own &&
      <Navigate replace to={{pathname: own, search: readerSettings.keptFrom(params).toString()}}/>,
    () => null);
};
