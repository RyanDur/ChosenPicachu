import {Maybe} from '@ryandur/sand';
import {unions} from '@components/unions';
import {game, Game, GameRecord} from '@components/chess/game';
import {GameKind} from './gameKind';

const deciderOf = (kind: GameKind, record: GameRecord): Game['decider'] => unions.caseOf(kind, {
  local: (): Game['decider'] => undefined,
  online: (): Game['decider'] => game.hasMove(game.comeBackTo(record)) ? 'server' : undefined
});

export const recordedGame = {
  of: (kind: GameKind, found: Maybe<GameRecord>): Game => {
    const record = found.map(({moves, ending}): GameRecord => ({moves, ending})).orElse({moves: []});
    return game.comeBackTo({...record, decider: deciderOf(kind, record)});
  }
};
