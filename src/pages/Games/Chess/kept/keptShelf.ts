import {Result} from '@ryandur/sand';
import {store} from '@components/store';
import type {Page} from '@page';
import {keptGames, NotKept, Shelf} from './keptGames';

type KeptShelf = {
  readonly subscribe: (changed: () => void) => () => void;
  readonly now: () => Result<Shelf, NotKept>;
};

export const keptShelf = (page: Page): KeptShelf => {
  const read = (): Result<Shelf, NotKept> => keptGames.readFrom(page);
  const shelf = store<Result<Shelf, NotKept>, void>({slice: {initial: read(), reduce: read}});
  const readAgain = (): void => shelf.dispatch();
  return {
    subscribe: changed => {
      const stopHearing = shelf.subscribe(() => changed());
      page.addEventListener('storage', readAgain);
      return () => {
        page.removeEventListener('storage', readAgain);
        stopHearing();
      };
    },
    now: () => shelf.state
  };
};
