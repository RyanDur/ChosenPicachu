import {Maybe, not, nothing, some} from '@ryandur/sand';
import {unions} from '@components/unions';
import {pieces, Side} from './pieces';
import {check} from './check';
import {arbiter, Standing} from './arbiter';
import {material} from './material';

type Resigned = {readonly type: 'resigned'; readonly side: Side};
type Drawn = {readonly type: 'drawn'};

export type SaidByThePlayers = Resigned | Drawn;

type Checkmated = {readonly type: 'checkmated'; readonly side: Side};

type Stalemated = {readonly type: 'stalemated'};

type TooFewPieces = {readonly type: 'tooFewPieces'};

export type Ending = SaidByThePlayers | Checkmated | Stalemated | TooFewPieces;

const reachedOnTheBoard = (standing: Standing): Maybe<Ending> => {
  const {placed, turn} = standing;
  if (not(arbiter.hasAMove(standing)))
    return some<Ending>(check.isOn(placed, turn) ? {type: 'checkmated', side: turn} : {type: 'stalemated'});
  return material.isTooLittle(placed) ? some<Ending>({type: 'tooFewPieces'}) : nothing();
};

const said = (ending: Ending): string => unions.caseOf(ending, 'type', {
  resigned: ({side}): string =>
    `${pieces.sideNamed(side)} resigned. ${pieces.sideNamed(pieces.otherSide(side))} wins.`,
  drawn: (): string => 'The players agreed a draw.',
  checkmated: ({side}): string => `Checkmate. ${pieces.sideNamed(pieces.otherSide(side))} wins.`,
  stalemated: (): string => 'Stalemate. The game is a draw.',
  tooFewPieces: (): string => 'Neither side has the pieces to give checkmate. The game is a draw.'
});

export const endings = {reachedOnTheBoard, said};
