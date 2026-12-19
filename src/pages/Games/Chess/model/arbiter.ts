import {failure, Result, success} from '@ryandur/sand';
import {unions} from '@components/unions';
import {Square} from './squares';
import {Kind, pieces, Side} from './pieces';
import {Move, Placement, placement} from './placement';
import {reach} from './reach';

type GameOver = {readonly type: 'gameOver'};
type OtherSidesPiece = {readonly type: 'otherSidesPiece'; readonly side: Side};
type OutOfReach = {readonly type: 'outOfReach'; readonly kind: Kind};

export type Refusal = GameOver | OtherSidesPiece | OutOfReach;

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

const reaches = (placed: Placement, {from, to}: Move): boolean =>
  reach.of(placed, from).map(reached => reached.includes(to)).orElse(true);

const withinReach = ({placed}: Standing, move: Move): Result<Move, Refusal> =>
  placement.pieceOn(placed, move.from)
    .map(({kind}): Result<Move, Refusal> =>
      reaches(placed, move) ? success(move) : failure({type: 'outOfReach', kind}))
    .orElse(success(move));

const judge = (standing: Standing, move: Move): Result<Move, Refusal> =>
  pickUp(standing, move.from).mBind(() => withinReach(standing, move));

const offers = (standing: Standing, move: Move): boolean =>
  reach.of(standing.placed, move.from).map(reached => reached.includes(move.to)).orElse(false)
  && judge(standing, move).isSuccess;

const howItMoves = (outOfReach: OutOfReach): string => unions.someCaseOf(outOfReach, 'kind', {
  rook: (): string => ' A rook moves along its row or its column, and stops at the first piece in its way.',
  bishop: (): string => ' A bishop moves along a diagonal, and stops at the first piece in its way.',
  queen: (): string =>
    ' A queen moves along a row, a column or a diagonal, and stops at the first piece in its way.',
  knight: (): string => ' A knight moves two squares one way and one square to the side.',
  king: (): string => ' A king moves one square in any direction.'
}).orElse('');

const reasonFor = (refusal: Refusal): string => unions.caseOf(refusal, 'type', {
  gameOver: (): string => 'The game is over, so no piece can move.',
  otherSidesPiece: ({side}): string =>
    `That piece is ${pieces.sideNamed(side)}’s, and it is ${pieces.sideNamed(pieces.otherSide(side))}’s move.`,
  outOfReach: (refused): string => `That move was turned away.${howItMoves(refused)}`
});

export const arbiter = {pickUp, judge, offers, reasonFor};
