import {failure, Maybe, maybe, not, Result} from '@ryandur/sand';
import {ids} from '@components';
import {store} from '@components/store';
import type {Page} from '@page';
import {StorageRefusal} from '../storageRefusal';
import {KeptGame, keptGames, Shelf} from './keptGames';
import {ShelfChange, shelfChange} from './shelfChange';

export type NotKept = StorageRefusal | 'removed';

type PlayedGame = Omit<KeptGame, 'owner'>;

export type KeptShelf = {
  readonly subscribe: (changed: () => void) => () => void;
  readonly now: () => Result<Shelf, StorageRefusal>;
  readonly keep: (game: PlayedGame) => Result<void, NotKept>;
  readonly copy: (id: string) => Result<void, NotKept>;
  readonly remove: (id: string) => Result<void, StorageRefusal>;
  readonly onPlayedElsewhere: (id: string, listener: (game: KeptGame) => void) => () => void;
};

const holds = ({games, unreadable}: Shelf, id: string): boolean =>
  games.some(game => game.id === id) || unreadable.includes(id);

const ownedBy = (owner: Maybe<string>, game: PlayedGame): KeptGame =>
  owner.map((name): KeptGame => ({...game, owner: name})).orElse(game);

type ShelfRead = Result<Shelf, StorageRefusal>;

export const keptShelf = (page: Page, signedInAs: () => Maybe<string>): KeptShelf => {
  const read = (): ShelfRead => keptGames.readFrom(page);
  const shelf = store<ShelfRead, ShelfChange>({slice: {initial: read(), reduce: (_, found) => found.shelf}});
  const wasRemovedElsewhere = (id: string): boolean => shelf.state.map(listed => holds(listed, id)).orElse(false)
    && read().map(there => not(holds(there, id))).orElse(false);
  const keptOn = (id: string): Maybe<KeptGame> =>
    maybe(read().map(({games}) => games).orElse([]).find(game => game.id === id));
  const ownerOf = (id: string): Maybe<string> => keptOn(id).map(kept => maybe(kept.owner)).orElse(signedInAs());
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
      const written = wasRemovedElsewhere(game.id)
        ? failure<NotKept, void>('removed')
        : keptGames.writeTo(page, ownedBy(ownerOf(game.id), game));
      readAgain();
      return written;
    },
    copy: id => {
      const copied: Result<void, NotKept> = keptOn(id)
        .map(game => keptGames.writeTo(page, ownedBy(signedInAs(), {...game, id: ids.fresh()})))
        .orElse(failure('removed'));
      readAgain();
      return copied;
    },
    remove: id => {
      const removed = keptGames.removeFrom(page, id);
      readAgain();
      return removed;
    },
    onPlayedElsewhere: (id, listener) => {
      const hear = ({key}: StorageEvent): void => {
        if (key !== keptGames.keyOf(id)) return;
        keptOn(id).map(listener);
      };
      page.addEventListener('storage', hear);
      return () => page.removeEventListener('storage', hear);
    }
  };
};
