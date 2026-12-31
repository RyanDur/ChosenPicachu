import {Maybe} from '@ryandur/sand';
import {unions} from '@components/unions';
import {game, Game, GameRecord} from '@components/chess/game';
import {OutsideRuling} from '@components/chess/rules';
import {GameKind} from './gameKind';

const outsideRulingOn = (kind: GameKind, record: GameRecord): OutsideRuling => unions.caseOf(kind, {
  local: (): OutsideRuling => ({}),
  online: (): OutsideRuling => game.hasMove(game.comeBackTo(record)) ? {decider: 'server'} : {}
});

export const recordedGame = {
  of: (kind: GameKind, found: Maybe<GameRecord>): Game => {
    const record = found.map(({moves, ending}): GameRecord => ({moves, ending})).orElse({moves: []});
    return game.comeBackTo({...record, ...outsideRulingOn(kind, record)});
  }
};
