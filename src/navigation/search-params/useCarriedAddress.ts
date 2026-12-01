import {useLocation} from 'react-router';
import {maybe, not} from '@ryandur/sand';
import {addressQuery} from './address-query';
import {useSearchParamsOnceHydrated} from './useSearchParamsOnceHydrated';
import {placesKept} from './places-kept';

export type Place = {
  to: string;
  heading?: string;
};

const carriedWith = (shown: URLSearchParams, own: URLSearchParams): URLSearchParams => {
  const carried = new URLSearchParams([...shown].filter(([name]) => not(own.has(name))));
  own.forEach((value, name) => carried.append(name, value));
  return carried;
};

export const useCarriedAddress = (): ((to: string, heading?: string) => string) => {
  const shown = useSearchParamsOnceHydrated();
  const {pathname} = useLocation();
  return (to, heading) => {
    const [address, written] = to.split('#');
    const [path, own = ''] = address.split('?');
    const kept = placesKept.carriedOn(shown, pathname, path);
    const search = addressQuery.from(carriedWith(kept, new URLSearchParams(own)));
    return `${path}${search}${maybe(heading).or(() => maybe(written)).map(id => `#${id}`).orElse('')}`;
  };
};
