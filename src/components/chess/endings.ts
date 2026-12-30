import {maybe, Maybe, nothing, some} from '@ryandur/sand';
import {unions} from '@components/unions';
import {pieces, Side} from './pieces';
import {BoardEnding, Checkmated, Stalemated} from './rules';

type Resigned = {readonly type: 'resigned'; readonly side: Side};
type Drawn = {readonly type: 'drawn'};
type DrawClaimed = {readonly type: 'drawClaimed'};

type RanOutOfTime = {readonly type: 'ranOutOfTime'; readonly side: Side; readonly isDrawn: boolean};

type DrawnWithNoReason = {readonly type: 'drawnWithNoReason'};

type CalledOff = {readonly type: 'calledOff'};

type Over = {readonly type: 'over'; readonly winner?: Side};

export type ToldEnding =
  | Resigned | Drawn | DrawClaimed | Checkmated | Stalemated | RanOutOfTime | DrawnWithNoReason | CalledOff | Over;

export type Ending = ToldEnding | BoardEnding;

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

const saidOf = (
  ending: Ending, {named, namedWithin, wins, drawAgreed}: Players
): string => unions.caseOf(ending, {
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

const winner = (ending: Ending): Maybe<Side> => unions.someCaseOf(ending, {
  resigned: ({side}): Maybe<Side> => some(pieces.otherSide(side)),
  checkmated: ({side}): Maybe<Side> => some(pieces.otherSide(side)),
  ranOutOfTime: ({side, isDrawn}): Maybe<Side> => isDrawn ? nothing() : some(pieces.otherSide(side)),
  over: (over): Maybe<Side> => maybe(over.winner)
}).mBind(won => won);

const isDraw = (ending: Ending): boolean => unions.someCaseOf(ending, {
  calledOff: (): boolean => false,
  over: (): boolean => false
}).orElse(winner(ending).map(() => false).orElse(true));

export const endings = {said, saidOf, winner, isDraw};
