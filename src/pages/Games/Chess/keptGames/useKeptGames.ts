import {ReactElement, useContext} from 'react';
import {has, Maybe, maybe, not} from '@ryandur/sand';
import {usePlayer} from '@components/lichess';
import {GameKind} from '../gameKind';
import {KeptGame} from './keptGame';
import {Shelf} from './keptGames';
import {ownership} from './ownership';
import {HeldKeptGames, KeptGamesContext} from './keptGamesContext';

type KeptGames = Pick<HeldKeptGames, 'canBeRead' | 'keep' | 'copy' | 'remove' | 'onPlayedElsewhere'> & {
  readonly yours: readonly KeptGame[];
  readonly anonymous: readonly KeptGame[];
  readonly unreadable: readonly string[];
  readonly blocked: boolean;
  readonly isAnonymous: (id: string) => boolean;
  readonly gameOn: (id: string) => Maybe<KeptGame>;
  readonly isKept: (id: string) => boolean;
  readonly isAnothers: (id: string) => boolean;
  readonly isYours: (id: string) => boolean;
  readonly typeOf: (id: string) => Maybe<GameKind['type']>;
  readonly whenRead: (show: () => ReactElement) => ReactElement | null;
};

const nothingKept: Shelf = {games: [], unreadable: []};

export const useKeptGames = (): KeptGames => {
  const {read, canBeRead, keep, copy, remove, onPlayedElsewhere} = useContext(KeptGamesContext);
  const {signedInAs} = usePlayer();
  const isSeen = ownership.letsSee(signedInAs());
  const {games, unreadable} = read.map(found => found.orElse(nothingKept)).orElse(nothingKept);
  const seen = games.filter(isSeen);
  const yours = seen.filter(({owner}) => has(owner));
  const anonymous = seen.filter(({owner}) => not(has(owner)));
  return {
    canBeRead,
    keep,
    copy,
    remove,
    onPlayedElsewhere,
    yours,
    anonymous,
    isAnonymous: id => anonymous.some(kept => kept.id === id),
    unreadable,
    blocked: read.map(found => found.either(() => false, () => true)).orElse(false),
    gameOn: id => maybe(seen.find(kept => kept.id === id)),
    isKept: id => seen.some(kept => kept.id === id),
    isAnothers: id => games.some(kept => kept.id === id && not(isSeen(kept))),
    isYours: id => yours.some(kept => kept.id === id),
    typeOf: id => maybe(games.find(kept => kept.id === id)).map(({type}) => type),
    whenRead: show => read.map(() => show()).orNull()
  };
};
