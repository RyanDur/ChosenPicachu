import {useLocation} from 'react-router';
import {useHydration} from '@components';
import {empty, maybe} from '@ryandur/sand';
import {addressQuery} from './addressQuery';
import {useHydratedSearchParams} from './useHydratedSearchParams';
import {placesKept} from './placesKept';

export type CarriedAddress = {readonly address: string};

type AddressBuilder = {toward: (to: string) => CarriedAddress};

type CarriedAddressBuilder = AddressBuilder & {
  without: (names: readonly string[]) => AddressBuilder;
};

export const useCarriedAddress = (): CarriedAddressBuilder => {
  const shown = useHydratedSearchParams();
  const {pathname} = useLocation();
  const hydrated = useHydration();
  const carriedTo = (to: string, leaving: readonly string[] = []): string => {
    const [pathAndQuery, fragment] = to.split('#');
    const [path, ownQuery = ''] = pathAndQuery.split('?');
    const toward = empty(path) ? pathname : path;
    const carried = hydrated ? placesKept.carriedOn(shown, pathname, toward) : new URLSearchParams();
    const search = addressQuery.fromParams(
      addressQuery.setInPlace(carried, [...new URLSearchParams(ownQuery)], leaving));
    return `${path}${search}${maybe(fragment).map(id => `#${id}`).orElse('')}`;
  };
  return {
    toward: to => ({address: carriedTo(to)}),
    without: names => ({toward: to => ({address: carriedTo(to, names)})})
  };
};
