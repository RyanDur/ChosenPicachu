import {FC} from 'react';
import {Navigate, useLocation} from 'react-router';
import {useHydrated} from '@components';
import {addressQuery, useSearchParamsOnceHydrated} from '@navigation/search-params';
import {ToLiveChoices} from '../ToLiveChoices';
import {retiredChoices} from './retired-choices';
import {tableTutorials} from './tutorial-pages';

export const ToItsOwnAddress: FC = () => {
  const {pathname, hash} = useLocation();
  const shown = useSearchParamsOnceHydrated();
  const hydrated = useHydrated();
  const settled = <ToLiveChoices retired={retiredChoices}/>;
  const search = addressQuery.from(shown);
  return tableTutorials.movedTo(pathname, hash).map(tableTutorials.addressOf).either(
    own => pathname === own ? settled : hydrated && <Navigate replace to={{pathname: own, search, hash}}/>,
    () => settled);
};
