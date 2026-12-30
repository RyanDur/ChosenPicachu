import {Maybe} from '@ryandur/sand';
import {unions} from '@components/unions';
import {game, Game, SoFar} from '@components/chess';
import {GameKind} from './keptGames';

const judgeOf = (kind: GameKind, soFar: SoFar): Game['judge'] => unions.caseOf(kind, {
  local: (): Game['judge'] => undefined,
  online: (): Game['judge'] => game.hasAMoveLeft(game.comeBackTo(soFar)) ? 'server' : undefined
});

export const gameSoFar = {
  of: (kind: GameKind, found: Maybe<SoFar>): Game => {
    const soFar = found.map(({moves, ending}): SoFar => ({moves, ending})).orElse({moves: []});
    return game.comeBackTo({...soFar, judge: judgeOf(kind, soFar)});
  }
};
