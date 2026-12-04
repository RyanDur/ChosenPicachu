import {useLocation} from 'react-router';
import {useHydrated} from '@components';
import {empty, maybe} from '@ryandur/sand';
import {addressQuery} from './address-query';
import {useSearchParamsOnceHydrated} from './useSearchParamsOnceHydrated';
import {placesKept} from './places-kept';
import {queryWithout} from './query-without';

const carriedWith = (shown: URLSearchParams, own: URLSearchParams): URLSearchParams =>
  new URLSearchParams([...queryWithout([...own.keys()], shown), ...own]);

export type CarriedAddress = {readonly address: string};

type Toward = {toward: (to: string) => CarriedAddress};

type Carried = Toward & {
  without: (names: string[]) => Toward;
  addressOf: (to: string | CarriedAddress) => string;
};

export const useCarriedAddress = (): Carried => {
  const shown = useSearchParamsOnceHydrated();
  const {pathname} = useLocation();
  const hydrated = useHydrated();
  const carriedTo = (to: string, leaving: string[] = []): string => {
    const [pathAndQuery, fragment] = to.split('#');
    const [path, ownQuery = ''] = pathAndQuery.split('?');
    const toward = empty(path) ? pathname : path;
    const carried = hydrated ? placesKept.carriedOn(shown, pathname, toward) : new URLSearchParams();
    const kept = queryWithout(leaving, carried);
    const search = addressQuery.from(carriedWith(kept, new URLSearchParams(ownQuery)));
    return `${path}${search}${maybe(fragment).map(id => `#${id}`).orElse('')}`;
  };
  return {
    toward: to => ({address: carriedTo(to)}),
    without: names => ({toward: to => ({address: carriedTo(to, names)})}),
    addressOf: to => typeof to === 'string' ? carriedTo(to) : to.address
  };
};
