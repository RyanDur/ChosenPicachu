import {ReactElement, useContext} from 'react';
import {has, Maybe, maybe, not} from '@ryandur/sand';
import {usePlayer} from '../lichess';
import {KeptGame, Shelf} from './keptGames';
import {ownership} from './ownership';
import {TheShelf} from './theShelf';

type ShelfRead = Pick<Shelf, 'unreadable'> & {readonly blocked: boolean};

type KeptGames = Pick<TheShelf, 'keep' | 'copy' | 'remove' | 'onPlayedElsewhere'> & {
  readonly yours: readonly KeptGame[];
  readonly anonymous: readonly KeptGame[];
  readonly anyUnreadable: boolean;
  readonly isAnonymous: (id: string) => boolean;
  readonly gameOn: (id: string) => Maybe<KeptGame>;
  readonly isKept: (id: string) => boolean;
  readonly isAnothers: (id: string) => boolean;
  readonly whenRead: (show: (shelf: ShelfRead) => ReactElement) => ReactElement | null;
};

const nothingKept: Shelf = {games: [], unreadable: []};

export const useKeptGames = (): KeptGames => {
  const {read, keep, copy, remove, onPlayedElsewhere} = useContext(TheShelf);
  const {signedInAs} = usePlayer();
  const isSeen = ownership.letsSee(signedInAs());
  const {games, unreadable} = read.map(found => found.orElse(nothingKept)).orElse(nothingKept);
  const seen = games.filter(isSeen);
  const anonymous = seen.filter(({owner}) => not(has(owner)));
  return {
    keep,
    copy,
    remove,
    onPlayedElsewhere,
    yours: seen.filter(({owner}) => has(owner)),
    anonymous,
    isAnonymous: id => anonymous.some(kept => kept.id === id),
    anyUnreadable: has(unreadable),
    gameOn: id => maybe(seen.find(kept => kept.id === id)),
    isKept: id => seen.some(kept => kept.id === id),
    isAnothers: id => games.some(kept => kept.id === id && not(isSeen(kept))),
    whenRead: show => read.map(found => show({
      unreadable,
      blocked: found.either(() => false, () => true)
    })).orNull()
  };
};
