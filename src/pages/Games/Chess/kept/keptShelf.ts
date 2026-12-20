import {failure, maybe, not, Result} from '@ryandur/sand';
import {store} from '@components/store';
import type {Page} from '@page';
import {StorageRefusal} from '../storageRefusal';
import {KeptGame, keptGames, Shelf} from './keptGames';
import {ShelfChange, shelfChange} from './shelfChange';

export type NotKept = StorageRefusal | 'removed';

export type KeptShelf = {
  readonly subscribe: (changed: () => void) => () => void;
  readonly now: () => Result<Shelf, StorageRefusal>;
  readonly keep: (game: KeptGame) => Result<void, NotKept>;
  readonly remove: (id: string) => Result<void, StorageRefusal>;
  readonly onPlayedElsewhere: (id: string, listener: (game: KeptGame) => void) => () => void;
};

const holds = ({games, unreadable}: Shelf, id: string): boolean =>
  games.some(game => game.id === id) || unreadable.includes(id);

type ShelfRead = Result<Shelf, StorageRefusal>;

export const keptShelf = (page: Page): KeptShelf => {
  const read = (): ShelfRead => keptGames.readFrom(page);
  const shelf = store<ShelfRead, ShelfChange>({slice: {initial: read(), reduce: (_, found) => found.shelf}});
  const wasRemovedElsewhere = (id: string): boolean => shelf.state.map(listed => holds(listed, id)).orElse(false)
    && read().map(there => not(holds(there, id))).orElse(false);
  const readAgain = (): void => shelf.dispatch(shelfChange.found(read()));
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
      const written = wasRemovedElsewhere(game.id) ? failure<NotKept, void>('removed') : keptGames.writeTo(page, game);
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
