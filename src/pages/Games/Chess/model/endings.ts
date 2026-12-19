import {Maybe, nothing, some} from '@ryandur/sand';
import {unions} from '@components/unions';
import {pieces, Side} from './pieces';
import {check} from './check';
import {arbiter, Standing} from './arbiter';

type Resigned = {readonly type: 'resigned'; readonly side: Side};
type Drawn = {readonly type: 'drawn'};

export type SaidByThePlayers = Resigned | Drawn;

type Checkmated = {readonly type: 'checkmated'; readonly side: Side};

type Stalemated = {readonly type: 'stalemated'};

export type Ending = SaidByThePlayers | Checkmated | Stalemated;

const reachedOnTheBoard = (standing: Standing): Maybe<Ending> => {
  const {placed, turn} = standing;
  if (arbiter.hasAMove(standing)) return nothing();
  return some<Ending>(check.isOn(placed, turn) ? {type: 'checkmated', side: turn} : {type: 'stalemated'});
};

const said = (ending: Ending): string => unions.caseOf(ending, 'type', {
  resigned: ({side}): string =>
    `${pieces.sideNamed(side)} resigned. ${pieces.sideNamed(pieces.otherSide(side))} wins.`,
  drawn: (): string => 'The players agreed a draw.',
  checkmated: ({side}): string => `Checkmate. ${pieces.sideNamed(pieces.otherSide(side))} wins.`,
  stalemated: (): string => 'Stalemate. The game is a draw.'
});

export const endings = {reachedOnTheBoard, said};
