import {failure, has, Maybe, maybe, not, nothing, Result, some} from '@ryandur/sand';
import {ids} from '@components';
import {store} from '@components/store';
import type {Page} from '@page/thePage';
import {game} from '../model';
import {StorageRefusal} from '../storageRefusal';
import {KeptGame, keptGames, PlayedGame, Shelf} from './keptGames';
import {ShelfChange, shelfChange} from './shelfChange';

export type NotKept = StorageRefusal | 'removed';

export type KeptShelf = {
  readonly subscribe: (changed: () => void) => () => void;
  readonly now: () => Result<Shelf, StorageRefusal>;
  readonly keep: (game: PlayedGame, board?: {readonly everKept: boolean}) => Result<void, NotKept>;
  readonly copy: (id: string) => Result<void, NotKept>;
  readonly remove: (id: string) => Result<void, StorageRefusal>;
  readonly onPlayedElsewhere: (id: string, listener: (game: KeptGame) => void) => () => void;
};

const holds = ({games, unreadable}: Shelf, id: string): boolean =>
  games.some(game => game.id === id) || unreadable.includes(id);

const ownedBy = (owner: Maybe<string>, game: PlayedGame): KeptGame =>
  owner.map((name): KeptGame => ({...game, owner: name})).orElse(game);

type ShelfRead = Result<Shelf, StorageRefusal>;

const isPlayedOn = (kept: KeptGame, played: PlayedGame): boolean =>
  not(game.areSameMoves(kept.moves, played.moves)) || has(kept.ending) !== has(played.ending);

export const keptShelf = (page: Page, signedInAs: () => Maybe<string>): KeptShelf => {
  const read = (): ShelfRead => keptGames.readFrom(page);
  const shelf = store<ShelfRead, ShelfChange>({slice: {initial: read(), reduce: (_, found) => found.shelf}});
  const isGone = (id: string): boolean => read().map(there => not(holds(there, id))).orElse(false);
  const keptOn = (id: string): Maybe<KeptGame> =>
    maybe(read().map(({games}) => games).orElse([]).find(game => game.id === id));
  const ownerOf = (id: string): Maybe<string> => keptOn(id).map(kept => maybe(kept.owner)).orElse(signedInAs());
  const lastPlayed = (played: PlayedGame): number => keptOn(played.id)
    .mBind((kept): Maybe<number> => isPlayedOn(kept, played) ? nothing() : some(kept.lastPlayed))
    .orElse(played.lastPlayed);
  const readAgain = (): void => shelf.dispatch(shelfChange.found({shelf: read()}));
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
    keep: (played, {everKept} = {everKept: false}) => {
      const written = everKept && isGone(played.id)
        ? failure<NotKept, void>('removed')
        : keptGames.writeTo(page, ownedBy(ownerOf(played.id), {...played, lastPlayed: lastPlayed(played)}));
      readAgain();
      return written;
    },
    copy: id => {
      const copied: Result<void, NotKept> = keptOn(id)
        .map(kept => keptGames.writeTo(page, ownedBy(signedInAs(), {...kept, id: ids.fresh()})))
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
