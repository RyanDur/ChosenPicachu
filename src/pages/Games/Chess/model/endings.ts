import {maybe, Maybe, not, nothing, some} from '@ryandur/sand';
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

type Checkmated = {readonly type: 'checkmated'; readonly side: Side};

type Stalemated = {readonly type: 'stalemated'};

type RanOutOfTime = {readonly type: 'ranOutOfTime'; readonly side: Side; readonly isDrawn: boolean};

type DrawnWithNoReason = {readonly type: 'drawnWithNoReason'};

type CalledOff = {readonly type: 'calledOff'};

type Over = {readonly type: 'over'; readonly winner?: Side};

type ReportedByLichess = Resigned | Checkmated | Stalemated | RanOutOfTime | DrawnWithNoReason | CalledOff | Over;

export type ToldEnding = Resigned | Drawn | DrawClaimed | ReportedByLichess;

type TooFewPieces = {readonly type: 'tooFewPieces'};

type FiftyMoves = {readonly type: 'fiftyMoves'};

type SeenFiveTimes = {readonly type: 'seenFiveTimes'};

export type Ending = ToldEnding | TooFewPieces | FiftyMoves | SeenFiveTimes;

export type Players = {
  readonly named: (side: Side) => string;
  readonly namedWithin: (side: Side) => string;
  readonly wins: (side: Side) => string;
  readonly drawAgreed: string;
};

const bySide: Players = {
  named: pieces.sideNamed,
  namedWithin: pieces.sideNamed,
  wins: side => `${pieces.sideNamed(side)} wins`,
  drawAgreed: 'The players agreed a draw.'
};

const reachedOnTheBoard = (standing: Standing): Maybe<Ending> => {
  const {placed, moves, turn} = standing;
  if (not(arbiter.hasAMove(standing)))
    return some<Ending>(check.isOn(placed, turn) ? {type: 'checkmated', side: turn} : {type: 'stalemated'});
  if (material.isTooLittle(placed)) return some<Ending>({type: 'tooFewPieces'});
  if (quietMoves.haveRunOut(moves)) return some<Ending>({type: 'fiftyMoves'});
  return positions.timesSeen(moves) >= 5 ? some<Ending>({type: 'seenFiveTimes'}) : nothing();
};

const saidOf = (
  ending: Ending, {named, namedWithin, wins, drawAgreed}: Players
): string => unions.caseOf(ending, 'type', {
  resigned: ({side}): string => `${named(side)} resigned. ${wins(pieces.otherSide(side))}.`,
  drawn: (): string => drawAgreed,
  drawClaimed: (): string => 'The same position came up three times, and a draw was claimed.',
  checkmated: ({side}): string => `Checkmate. ${wins(pieces.otherSide(side))}.`,
  ranOutOfTime: ({side, isDrawn}): string => isDrawn
    ? `${named(side)} ran out of time, and ${namedWithin(pieces.otherSide(side))} cannot give checkmate. `
      + 'The game is a draw.'
    : `${named(side)} ran out of time. ${wins(pieces.otherSide(side))}.`,
  drawnWithNoReason: (): string => 'The game is a draw.',
  calledOff: (): string => 'The game was called off. Nobody wins.',
  over: ({winner}): string => `The game is over. ${maybe(winner).map(wins).orElse('Nobody wins')}.`,
  stalemated: (): string => 'Stalemate. The game is a draw.',
  tooFewPieces: (): string => 'Neither side has the pieces to give checkmate. The game is a draw.',
  fiftyMoves: (): string => 'Fifty moves have passed without a capture or a pawn move. The game is a draw.',
  seenFiveTimes: (): string => 'The same position has come up five times. The game is a draw.'
});

const said = (ending: Ending): string => saidOf(ending, bySide);

const winner = (ending: Ending): Maybe<Side> => unions.someCaseOf(ending, 'type', {
  resigned: ({side}): Maybe<Side> => some(pieces.otherSide(side)),
  checkmated: ({side}): Maybe<Side> => some(pieces.otherSide(side)),
  ranOutOfTime: ({side, isDrawn}): Maybe<Side> => isDrawn ? nothing() : some(pieces.otherSide(side)),
  over: (over): Maybe<Side> => maybe(over.winner)
}).mBind(won => won);

const isDraw = (ending: Ending): boolean => unions.someCaseOf(ending, 'type', {
  calledOff: (): boolean => false,
  over: (): boolean => false
}).orElse(winner(ending).map(() => false).orElse(true));

export const endings = {reachedOnTheBoard, said, saidOf, winner, isDraw};
