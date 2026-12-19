import {failure, Result, success} from '@ryandur/sand';
import {unions} from '@components/unions';
import {Square} from './squares';
import {pieces, Side} from './pieces';
import {Move, Placement, placement} from './placement';

type GameOver = {readonly type: 'gameOver'};
type OtherSidesPiece = {readonly type: 'otherSidesPiece'; readonly side: Side};

export type Refusal = GameOver | OtherSidesPiece;

export type Standing = {readonly placed: Placement; readonly turn: Side; readonly over: boolean};

const stillOn = ({over}: Standing, square: Square): Result<Square, Refusal> =>
  over ? failure({type: 'gameOver'}) : success(square);

const notTheOtherSides = ({placed, turn}: Standing, square: Square): Result<Square, Refusal> =>
  placement.pieceOn(placed, square)
    .map(({side}): Result<Square, Refusal> =>
      side === turn ? success(square) : failure({type: 'otherSidesPiece', side}))
    .orElse(success(square));

const pickUp = (standing: Standing, square: Square): Result<Square, Refusal> =>
  stillOn(standing, square).mBind(allowed => notTheOtherSides(standing, allowed));

const judge = (standing: Standing, move: Move): Result<Move, Refusal> =>
  pickUp(standing, move.from).map(() => move);

const reasonFor = (refusal: Refusal): string => unions.caseOf(refusal, 'type', {
  gameOver: (): string => 'The game is over, so no piece can move.',
  otherSidesPiece: ({side}): string =>
    `That piece is ${pieces.sideNamed(side)}’s, and it is ${pieces.sideNamed(pieces.otherSide(side))}’s move.`
});

export const arbiter = {pickUp, judge, reasonFor};
