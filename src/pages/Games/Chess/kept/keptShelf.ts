import {maybe, Result} from '@ryandur/sand';
import {store} from '@components/store';
import type {Page} from '@page';
import {KeptGame, keptGames, NotKept, Shelf} from './keptGames';

export type KeptShelf = {
  readonly subscribe: (changed: () => void) => () => void;
  readonly now: () => Result<Shelf, NotKept>;
  readonly keep: (game: KeptGame) => Result<void, NotKept>;
  readonly remove: (id: string) => Result<void, NotKept>;
  readonly onPlayedElsewhere: (id: string, listener: (game: KeptGame) => void) => () => void;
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
    now: () => shelf.state,
    keep: game => {
      const written = keptGames.writeTo(page, game);
      readAgain();
      return written;
    },
    remove: id => {
      const removed = keptGames.removeFrom(page, id);
      readAgain();
      return removed;
    },
    onPlayedElsewhere: (id, listener) => {
      const hear = ({key}: StorageEvent): void => {
        if (key !== keptGames.keyOf(id)) return;
        read().map(({games}) => maybe(games.find(game => game.id === id)).map(listener));
      };
      page.addEventListener('storage', hear);
      return () => page.removeEventListener('storage', hear);
    }
  };
};
