import {Maybe, not, some} from '@ryandur/sand';
import {unions} from '@components/unions';
import {game, Game, SoFar} from '@components/chess';
import {GamesListed, noneListed} from '@components/lichess/listedGames';
import {GameKind, KeptGame} from './keptGames';

const judgeOf = (kind: GameKind, soFar: SoFar): Game['judge'] => unions.caseOf(kind, {
  local: (): Game['judge'] => undefined,
  online: (): Game['judge'] => game.hasAMoveLeft(game.comeBackTo(soFar)) ? 'server' : undefined
});

const opened = (kind: GameKind, found: Maybe<SoFar>): Game => {
  const soFar = found.map(({moves, ending}): SoFar => ({moves, ending})).orElse({moves: []});
  return game.comeBackTo({...soFar, judge: judgeOf(kind, soFar)});
};

const hasEnded = (kept: KeptGame): boolean => game.read(opened(kept, some(kept))).hasEnded();

const stillGoingFirst = (
  kept: readonly KeptGame[], {going, finished}: Pick<GamesListed, 'going' | 'finished'> = noneListed
): readonly string[] => {
  const listed = [...going, ...finished];
  const onlyKept = kept.filter(({id}) => listed.every(online => online.id !== id));
  const ended = [...finished, ...onlyKept.filter(hasEnded)].sort((one, other) => other.lastPlayed - one.lastPlayed);
  return [...going, ...onlyKept.filter(found => not(hasEnded(found))), ...ended].map(({id}) => id);
};

export const keptGame = {
  kindOf: (kept: Maybe<GameKind>): GameKind => kept.map(found => unions.caseOf(found, {
    local: ({type, clock}): GameKind => ({type, clock}),
    online: ({type, opponent, side, clock}): GameKind => ({type, opponent, side, clock})
  })).orElse({type: 'local'}),
  opened,
  stillGoingFirst
};
