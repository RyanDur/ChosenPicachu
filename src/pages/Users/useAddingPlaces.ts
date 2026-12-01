import {not} from '@ryandur/sand';
import {Paths} from '@navigation';
import {addressQuery, useSearchParamsOnceHydrated} from '@navigation/search-params';

type AddingPlaces = {
  adding: string;
  copying: (id: string) => string;
};

const theUsersOwn = ['id', 'mode'];

export const useAddingPlaces = (): AddingPlaces => {
  const [shown] = useSearchParamsOnceHydrated();
  const others = [...shown].filter(([name]) => not(theUsersOwn.includes(name)));
  const placeWith = (chosen: [string, string][]): string =>
    `${Paths.users}${addressQuery.from(new URLSearchParams([...others, ...chosen]))}`;
  return {adding: placeWith([]), copying: id => placeWith([['id', id]])};
};
