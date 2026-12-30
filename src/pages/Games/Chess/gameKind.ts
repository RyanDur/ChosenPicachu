import {Maybe} from '@ryandur/sand';
import {unions} from '@components/unions';
import {Clock} from '@components/chess/clock';
import {Side} from '@components/chess';
import type {Opponent} from '@components/lichess';

export type GameKind = {readonly type: 'local'; readonly clock?: Clock} | {
  readonly type: 'online';
  readonly opponent: Opponent;
  readonly side: Side;
  readonly clock?: Clock;
};

export const gameKind = {
  of: (kind: Maybe<GameKind>): GameKind => kind.map(found => unions.caseOf(found, {
    local: ({type, clock}): GameKind => ({type, clock}),
    online: ({type, opponent, side, clock}): GameKind => ({type, opponent, side, clock})
  })).orElse({type: 'local'})
};
