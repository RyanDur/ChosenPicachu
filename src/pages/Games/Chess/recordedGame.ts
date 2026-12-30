import {Maybe} from '@ryandur/sand';
import {unions} from '@components/unions';
import {game, Game, GameRecord} from '@components/chess/game';
import {GameKind} from './gameKind';

const judgeOf = (kind: GameKind, record: GameRecord): Game['judge'] => unions.caseOf(kind, {
  local: (): Game['judge'] => undefined,
  online: (): Game['judge'] => game.hasMove(game.comeBackTo(record)) ? 'server' : undefined
});

export const recordedGame = {
  of: (kind: GameKind, found: Maybe<GameRecord>): Game => {
    const record = found.map(({moves, ending}): GameRecord => ({moves, ending})).orElse({moves: []});
    return game.comeBackTo({...record, judge: judgeOf(kind, record)});
  }
};
