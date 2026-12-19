import {useState, useSyncExternalStore} from 'react';
import {Maybe, nothing, Result, some} from '@ryandur/sand';
import {useHydrated} from '@components';
import {usePage} from '@page';
import {NotKept, Shelf} from './keptGames';
import {keptShelf} from './keptShelf';

export const useShelf = (): Maybe<Result<Shelf, NotKept>> => {
  const page = usePage();
  const [shelf] = useState(() => keptShelf(page));
  const read = useSyncExternalStore(shelf.subscribe, shelf.now, shelf.now);
  return useHydrated() ? some(read) : nothing();
};
