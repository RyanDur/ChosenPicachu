import {useLocation} from 'react-router';
import {empty, maybe, not} from '@ryandur/sand';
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

export type CarriedAddress = {readonly address: string};

type Carried = ((to: string, heading?: string) => string) & {
  without: (names: string[]) => {toward: (to: string) => CarriedAddress};
};

export const useCarriedAddress = (): Carried => {
  const shown = useSearchParamsOnceHydrated();
  const {pathname} = useLocation();
  const carriedTo = (to: string, heading?: string, leaving: string[] = []): string => {
    const [address, written] = to.split('#');
    const [path, own = ''] = address.split('?');
    const kept = placesKept.carriedOn(shown, pathname, empty(path) ? pathname : path);
    leaving.forEach(name => kept.delete(name));
    const search = addressQuery.from(carriedWith(kept, new URLSearchParams(own)));
    return `${path}${search}${maybe(heading).or(() => maybe(written)).map(id => `#${id}`).orElse('')}`;
  };
  return Object.assign((to: string, heading?: string) => carriedTo(to, heading), {
    without: (names: string[]) => ({
      toward: (to: string): CarriedAddress => ({address: carriedTo(to, undefined, names)})
    })
  });
};
