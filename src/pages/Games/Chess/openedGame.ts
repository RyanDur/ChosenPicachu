import {Maybe, not, some} from '@ryandur/sand';
import {unions} from '@components/unions';
import {game, Game, SoFar} from './model';
import {GameKind, KeptGame} from './kept';
import {GamesListed} from './lichess';

const judgeOf = (kind: GameKind, soFar: SoFar): Game['judge'] => unions.caseOf(kind, 'type', {
  local: (): Game['judge'] => undefined,
  computer: (): Game['judge'] => game.hasAMoveLeft(game.comeBackTo(soFar)) ? 'lichess' : undefined
});

const from = (kind: GameKind, found: Maybe<SoFar>): Game => {
  const soFar = found.map(({moves, ending}): SoFar => ({moves, ending})).orElse({moves: []});
  return game.comeBackTo({...soFar, judge: judgeOf(kind, soFar)});
};

const hasEnded = (kept: KeptGame): boolean => game.read(from(kept, some(kept))).hasEnded();

const noneListed: GamesListed = {going: [], finished: []};

const stillGoingFirst = (kept: readonly KeptGame[], {going, finished} = noneListed): readonly string[] => {
  const listed = [...going, ...finished];
  const onlyKept = kept.filter(({id}) => listed.every(online => online.id !== id));
  const ended = [...finished, ...onlyKept.filter(hasEnded)].sort((one, other) => other.lastPlayed - one.lastPlayed);
  return [...going, ...onlyKept.filter(found => not(hasEnded(found))), ...ended].map(({id}) => id);
};

export const openedGame = {
  kindOf: (kept: Maybe<GameKind>): GameKind => kept.map(found => unions.caseOf(found, 'type', {
    local: ({type, clock}): GameKind => ({type, clock}),
    computer: ({type, level, side, clock}): GameKind => ({type, level, side, clock})
  })).orElse({type: 'local'}),
  from,
  stillGoingFirst
};
