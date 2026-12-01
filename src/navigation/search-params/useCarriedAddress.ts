import {maybe, not} from '@ryandur/sand';
import {addressQuery} from './address-query';
import {useSearchParamsOnceHydrated} from './useSearchParamsOnceHydrated';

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
  const [shown] = useSearchParamsOnceHydrated();
  return (to, heading) => {
    const [path, own = ''] = to.split('?');
    const search = addressQuery.from(carriedWith(shown, new URLSearchParams(own)));
    return `${path}${search}${maybe(heading).map(id => `#${id}`).orElse('')}`;
  };
};
