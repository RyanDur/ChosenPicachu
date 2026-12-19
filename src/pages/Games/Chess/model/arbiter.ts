import {failure, not, Result, success} from '@ryandur/sand';
import {unions} from '@components/unions';
import {Rank, Square, squares} from './squares';
import {Kind, pieces, Side} from './pieces';
import {Castle} from './castles';
import {Move, Placement, placement} from './placement';
import {reach} from './reach';
import {passing} from './passing';
import {check} from './check';

type GameOver = {readonly type: 'gameOver'};
type OtherSidesPiece = {readonly type: 'otherSidesPiece'; readonly side: Side};
type OutOfReach = {readonly type: 'outOfReach'; readonly kind: Kind};
type CannotCastle = {readonly type: 'cannotCastle'};
type StaysInCheck = {readonly type: 'staysInCheck'};
type ExposesKing = {readonly type: 'exposesKing'};

export type Refusal = GameOver | OtherSidesPiece | OutOfReach | CannotCastle | StaysInCheck | ExposesKing;

export type Standing = {readonly placed: Placement; readonly moves: readonly Move[]; readonly turn: Side};

export type GameStanding = Standing & {readonly over: boolean};

const stillOn = ({over}: GameStanding, square: Square): Result<Square, Refusal> =>
  over ? failure({type: 'gameOver'}) : success(square);

const notTheOtherSides = ({placed, turn}: Standing, square: Square): Result<Square, Refusal> =>
  placement.pieceOn(placed, square)
    .map(({side}): Result<Square, Refusal> =>
      side === turn ? success(square) : failure({type: 'otherSidesPiece', side}))
    .orElse(success(square));

const pickUp = (standing: GameStanding, square: Square): Result<Square, Refusal> =>
  stillOn(standing, square).mBind(allowed => notTheOtherSides(standing, allowed));

const reachedFrom = ({placed, moves}: Standing, from: Square): readonly Square[] =>
  [...reach.of(placed, from), ...passing.openTo(placed, moves, from).map(square => [square]).orElse([])];

const withinReach = (standing: Standing, move: Move): Result<Move, Refusal> =>
  placement.pieceOn(standing.placed, move.from)
    .map(({kind}): Result<Move, Refusal> =>
      reachedFrom(standing, move.from).includes(move.to) ? success(move) : failure({type: 'outOfReach', kind}))
    .orElse(success(move));

const neverMoved = ({placed, moves}: Standing, square: Square): boolean =>
  placed.has(square) && moves.every(({to}) => to !== square);

const canCastle = (standing: Standing, {king, rook, between, kingStandsOn}: Castle): boolean => {
  const {placed, turn} = standing;
  return neverMoved(standing, king.from) && neverMoved(standing, rook.from)
    && between.every(square => not(placed.has(square)))
    && kingStandsOn.every(to => not(check.isOn(placement.moved(placed, {from: king.from, to}), turn)));
};

const asThePieceMoves = (standing: Standing, move: Move): Result<Move, Refusal> =>
  placement.castleMadeBy(standing.placed, move)
    .map((castle): Result<Move, Refusal> =>
      canCastle(standing, castle) ? success(move) : failure({type: 'cannotCastle'}))
    .orElse(withinReach(standing, move));

const keepsItsKingSafe = ({placed, turn}: Standing, move: Move): Result<Move, Refusal> => {
  if (not(check.isOn(placement.moved(placed, move), turn))) return success(move);
  return failure({type: check.isOn(placed, turn) ? 'staysInCheck' : 'exposesKing'});
};

const judge = (standing: GameStanding, move: Move): Result<Move, Refusal> =>
  pickUp(standing, move.from)
    .mBind(() => asThePieceMoves(standing, move))
    .mBind(allowed => keepsItsKingSafe(standing, allowed));

const hasAMove = (standing: Standing): boolean => {
  const {placed, turn} = standing;
  return [...placed].some(([from, {side}]) => side === turn
    && reachedFrom(standing, from).some(to => keepsItsKingSafe(standing, {from, to}).isSuccess));
};

const offers = (standing: GameStanding, move: Move): boolean => judge(standing, move).isSuccess;

const lastRanks: Readonly<Record<Side, Rank>> = {white: 8, black: 1};

const promotes = (placed: Placement, {from, to}: Move): boolean => placement.pieceOn(placed, from)
  .map(({side, kind}) => kind === 'pawn' && squares.onRank(lastRanks[side]).includes(to))
  .orElse(false);

const howItMoves = (outOfReach: OutOfReach): string => unions.caseOf(outOfReach, 'kind', {
  rook: (): string => ' A rook moves along its row or its column, and stops at the first piece in its way.',
  bishop: (): string => ' A bishop moves along a diagonal, and stops at the first piece in its way.',
  queen: (): string =>
    ' A queen moves along a row, a column or a diagonal, and stops at the first piece in its way.',
  knight: (): string => ' A knight moves two squares one way and one square to the side.',
  king: (): string => ' A king moves one square in any direction.',
  pawn: (): string => ' A pawn moves forward one square, or two from its starting square, when the way is empty.'
    + ' It takes one square forward on a diagonal.'
});

const reasonFor = (refusal: Refusal): string => unions.caseOf(refusal, 'type', {
  gameOver: (): string => 'The game is over, so no piece can move.',
  otherSidesPiece: ({side}): string =>
    `That piece is ${pieces.sideNamed(side)}’s, and it is ${pieces.sideNamed(pieces.otherSide(side))}’s move.`,
  outOfReach: (refused): string => `That move was turned away.${howItMoves(refused)}`,
  cannotCastle: (): string => 'That move was turned away. '
    + 'To castle, the king and that rook must not have moved, the squares between them must be empty, '
    + 'and the king must not be in check or cross an attacked square.',
  staysInCheck: (): string =>
    'That move was turned away. Your king is in check, and that move does not end the check.',
  exposesKing: (): string => 'That move was turned away. It would leave your own king attacked.'
});

export const arbiter = {pickUp, judge, offers, hasAMove, promotes, reasonFor};
