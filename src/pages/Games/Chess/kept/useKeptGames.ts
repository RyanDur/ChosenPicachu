import {ReactElement, useContext} from 'react';
import {empty, has, Maybe, maybe} from '@ryandur/sand';
import {KeptGame, Shelf} from './keptGames';
import {TheShelf} from './theShelf';

type SaidOfTheShelf = {readonly noneKept: string; readonly someKept: string; readonly blocked: string};

type ShelfRead = Shelf & {readonly saying: (said: SaidOfTheShelf) => string};

type KeptGames = Pick<TheShelf, 'keep' | 'remove' | 'onPlayedElsewhere'> & {
  readonly gameOn: (id: string) => Maybe<KeptGame>;
  readonly isKept: (id: string) => boolean;
  readonly whenRead: (show: (shelf: ShelfRead) => ReactElement) => ReactElement | null;
};

const nothingKept: Shelf = {games: [], unreadable: []};

export const useKeptGames = (): KeptGames => {
  const {read, keep, remove, onPlayedElsewhere} = useContext(TheShelf);
  const {games} = read.map(found => found.orElse(nothingKept)).orElse(nothingKept);
  return {
    keep,
    remove,
    onPlayedElsewhere,
    gameOn: id => maybe(games.find(kept => kept.id === id)),
    isKept: id => has(games.filter(kept => kept.id === id)),
    whenRead: show => read.map(found => show({
      ...found.orElse(nothingKept),
      saying: ({noneKept, someKept, blocked}) =>
        found.either(shelf => empty(shelf.games) && empty(shelf.unreadable) ? noneKept : someKept, () => blocked)
    })).orNull()
  };
};
