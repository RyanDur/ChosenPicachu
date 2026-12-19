import {Maybe, not, nothing, some} from '@ryandur/sand';
import {unions} from '@components/unions';
import {pieces, Side} from './pieces';
import {check} from './check';
import {arbiter, Standing} from './arbiter';
import {material} from './material';
import {positions} from './positions';
import {quietMoves} from './quietMoves';

type Resigned = {readonly type: 'resigned'; readonly side: Side};
type Drawn = {readonly type: 'drawn'};
type DrawClaimed = {readonly type: 'drawClaimed'};

export type SaidByThePlayers = Resigned | Drawn | DrawClaimed;

type Checkmated = {readonly type: 'checkmated'; readonly side: Side};

type Stalemated = {readonly type: 'stalemated'};

type TooFewPieces = {readonly type: 'tooFewPieces'};

type FiftyMoves = {readonly type: 'fiftyMoves'};

type SeenFiveTimes = {readonly type: 'seenFiveTimes'};

export type Ending =
  SaidByThePlayers | Checkmated | Stalemated | TooFewPieces | FiftyMoves | SeenFiveTimes;

const reachedOnTheBoard = (standing: Standing): Maybe<Ending> => {
  const {placed, moves, turn} = standing;
  if (not(arbiter.hasAMove(standing)))
    return some<Ending>(check.isOn(placed, turn) ? {type: 'checkmated', side: turn} : {type: 'stalemated'});
  if (material.isTooLittle(placed)) return some<Ending>({type: 'tooFewPieces'});
  if (quietMoves.haveRunOut(moves)) return some<Ending>({type: 'fiftyMoves'});
  return positions.timesSeen(moves) >= 5 ? some<Ending>({type: 'seenFiveTimes'}) : nothing();
};

const said = (ending: Ending): string => unions.caseOf(ending, 'type', {
  resigned: ({side}): string =>
    `${pieces.sideNamed(side)} resigned. ${pieces.sideNamed(pieces.otherSide(side))} wins.`,
  drawn: (): string => 'The players agreed a draw.',
  drawClaimed: (): string => 'The same position came up three times, and a draw was claimed.',
  checkmated: ({side}): string => `Checkmate. ${pieces.sideNamed(pieces.otherSide(side))} wins.`,
  stalemated: (): string => 'Stalemate. The game is a draw.',
  tooFewPieces: (): string => 'Neither side has the pieces to give checkmate. The game is a draw.',
  fiftyMoves: (): string => 'Fifty moves have passed without a capture or a pawn move. The game is a draw.',
  seenFiveTimes: (): string => 'The same position has come up five times. The game is a draw.'
});

const winner = (ending: Ending): Maybe<Side> => unions.someCaseOf(ending, 'type', {
  resigned: ({side}): Side => pieces.otherSide(side),
  checkmated: ({side}): Side => pieces.otherSide(side)
});

export const endings = {reachedOnTheBoard, said, winner};
