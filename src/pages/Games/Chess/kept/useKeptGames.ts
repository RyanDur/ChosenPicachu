import {ReactElement, useContext} from 'react';
import {empty, Maybe, maybe, not} from '@ryandur/sand';
import {usePlayer} from '../lichess';
import {KeptGame, Shelf} from './keptGames';
import {ownership} from './ownership';
import {TheShelf} from './theShelf';

type SaidOfTheShelf = {readonly noneKept: string; readonly someKept: string; readonly blocked: string};

type ShelfRead = Shelf & {readonly saying: (said: SaidOfTheShelf) => string};

type KeptGames = Pick<TheShelf, 'keep' | 'remove' | 'onPlayedElsewhere'> & {
  readonly gameOn: (id: string) => Maybe<KeptGame>;
  readonly isKept: (id: string) => boolean;
  readonly isAnothers: (id: string) => boolean;
  readonly whenRead: (show: (shelf: ShelfRead) => ReactElement) => ReactElement | null;
};

const nothingKept: Shelf = {games: [], unreadable: []};

export const useKeptGames = (): KeptGames => {
  const {read, keep, remove, onPlayedElsewhere} = useContext(TheShelf);
  const {signedInAs} = usePlayer();
  const isSeen = ownership.letsSee(signedInAs());
  const {games} = read.map(found => found.orElse(nothingKept)).orElse(nothingKept);
  const seen = games.filter(isSeen);
  return {
    keep,
    remove,
    onPlayedElsewhere,
    gameOn: id => maybe(seen.find(kept => kept.id === id)),
    isKept: id => seen.some(kept => kept.id === id),
    isAnothers: id => games.some(kept => kept.id === id && not(isSeen(kept))),
    whenRead: show => read.map(found => show({
      ...found.orElse(nothingKept),
      games: seen,
      saying: ({noneKept, someKept, blocked}) =>
        found.either(shelf => empty(seen) && empty(shelf.unreadable) ? noneKept : someKept, () => blocked)
    })).orNull()
  };
};
