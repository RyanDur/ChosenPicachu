import {Paths} from '@navigation';
import {addressQuery, useSearchParamsObject} from '@navigation/search-params';

type AddingPlaces = {
  adding: string;
  copying: (id: string) => string;
};

export const useAddingPlaces = (): AddingPlaces => {
  const others = useSearchParamsObject({}).searchWithout(['id', 'mode']);
  const placeWith = (chosen: [string, string][]): string =>
    `${Paths.users}${addressQuery.from(new URLSearchParams([...new URLSearchParams(others), ...chosen]))}`;
  return {adding: placeWith([]), copying: id => placeWith([['id', id]])};
};
