import {FC} from 'react';
import {Navigate, Path, useLocation} from 'react-router';
import {Maybe, nothing} from '@ryandur/sand';
import {useHydrated} from '@components';
import {useSearchParamsOnceHydrated} from '@navigation/search-params';
import {movers} from './movers';
import {retiredChoices} from './retired-choices';
import {useLiveChoices} from './useLiveChoices';
import {movedAddress} from './movedAddress';

export const MovesOn: FC = () => {
  const {pathname, hash} = useLocation();
  const params = useSearchParamsOnceHydrated();
  const hydrated = useHydrated();
  const moved = movers
    .reduce((first: Maybe<Path>, mover) => first.or(() => mover.movedFrom(pathname, params, hash)), nothing())
    .map(place => ({...place, search: retiredChoices.searchWithout(new URLSearchParams(place.search))}));
  useLiveChoices(retiredChoices, moved.isNothing);
  return hydrated && movedAddress(moved).whenMoved(place => <Navigate replace to={place}/>);
};
