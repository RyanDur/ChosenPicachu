import {Side} from '../pieces';

type Checkmated = {readonly type: 'checkmated'; readonly side: Side};
type Stalemated = {readonly type: 'stalemated'};
type TooFewPieces = {readonly type: 'tooFewPieces'};
type FiftyMoves = {readonly type: 'fiftyMoves'};
type SeenFiveTimes = {readonly type: 'seenFiveTimes'};

export type BoardEnding = Checkmated | Stalemated | TooFewPieces | FiftyMoves | SeenFiveTimes;

type Resigned = {readonly type: 'resigned'; readonly side: Side};
type Drawn = {readonly type: 'drawn'};
type DrawClaimed = {readonly type: 'drawClaimed'};

export type RanOutOfTime = {readonly type: 'ranOutOfTime'; readonly side: Side; readonly isDrawn: boolean};

type DrawnWithNoReason = {readonly type: 'drawnWithNoReason'};

type DrawnWithoutAgreement = {readonly type: 'drawnWithoutAgreement'};

type CalledOff = {readonly type: 'calledOff'};

type Over = {readonly type: 'over'; readonly winner?: Side};

export type ToldEnding =
  | Resigned | Drawn | DrawClaimed | Checkmated | Stalemated | RanOutOfTime | DrawnWithNoReason
  | DrawnWithoutAgreement | CalledOff | Over;

export type Ending = ToldEnding | BoardEnding;
