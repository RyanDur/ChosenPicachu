import {useLocation} from 'react-router';
import {useHydration} from '@components';
import {empty, maybe} from '@ryandur/sand';
import {addressQuery} from './addressQuery';
import {useSearchParamsOnceHydrated} from './useSearchParamsOnceHydrated';
import {placesKept} from './placesKept';

const carriedWith = (shown: URLSearchParams, own: URLSearchParams): URLSearchParams =>
  new URLSearchParams([...addressQuery.without([...own.keys()], shown), ...own]);

export type CarriedAddress = {readonly address: string};

type AddressBuilder = {toward: (to: string) => CarriedAddress};

type CarriedAddressBuilder = AddressBuilder & {
  without: (names: readonly string[]) => AddressBuilder;
};

export const useCarriedAddress = (): CarriedAddressBuilder => {
  const shown = useSearchParamsOnceHydrated();
  const {pathname} = useLocation();
  const hydrated = useHydration();
  const carriedTo = (to: string, leaving: readonly string[] = []): string => {
    const [pathAndQuery, fragment] = to.split('#');
    const [path, ownQuery = ''] = pathAndQuery.split('?');
    const toward = empty(path) ? pathname : path;
    const carried = hydrated ? placesKept.carriedOn(shown, pathname, toward) : new URLSearchParams();
    const kept = addressQuery.without(leaving, carried);
    const search = addressQuery.fromParams(carriedWith(kept, new URLSearchParams(ownQuery)));
    return `${path}${search}${maybe(fragment).map(id => `#${id}`).orElse('')}`;
  };
  return {
    toward: to => ({address: carriedTo(to)}),
    without: names => ({toward: to => ({address: carriedTo(to, names)})})
  };
};
