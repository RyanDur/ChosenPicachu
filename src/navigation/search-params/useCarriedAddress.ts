import {useLocation} from 'react-router';
import {useHydrated} from '@components';
import {empty, maybe, not} from '@ryandur/sand';
import {addressQuery} from './address-query';
import {useSearchParamsOnceHydrated} from './useSearchParamsOnceHydrated';
import {placesKept} from './places-kept';

const carriedWith = (shown: URLSearchParams, own: URLSearchParams): URLSearchParams => {
  const carried = new URLSearchParams([...shown].filter(([name]) => not(own.has(name))));
  own.forEach((value, name) => carried.append(name, value));
  return carried;
};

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
    const kept = hydrated ? placesKept.carriedOn(shown, pathname, toward) : new URLSearchParams();
    leaving.forEach(name => kept.delete(name));
    const search = addressQuery.from(carriedWith(kept, new URLSearchParams(ownQuery)));
    return `${path}${search}${maybe(fragment).map(id => `#${id}`).orElse('')}`;
  };
  return {
    toward: to => ({address: carriedTo(to)}),
    without: names => ({toward: to => ({address: carriedTo(to, names)})}),
    addressOf: to => typeof to === 'string' ? carriedTo(to) : to.address
  };
};
