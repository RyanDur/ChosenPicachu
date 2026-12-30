import {failure, not, Result, success} from '@ryandur/sand';
import {unions} from '@components/unions';
import {Square} from '../squares';
import {Kind, pieces, Placement, Side} from '../pieces';
import {Castle} from './castles';
import {castlingRights} from './castlingRights';
import {Move} from '../move';
import {placement} from './placement';
import {enPassant} from './enPassant';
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

const refusesOtherSide = ({placed, turn}: Standing, square: Square): Result<Square, Refusal> =>
  placement.pieceOn(placed, square)
    .map(({side}): Result<Square, Refusal> =>
      side === turn ? success(square) : failure({type: 'otherSidesPiece', side}))
    .orElse(success(square));

const pickUp = (standing: GameStanding, square: Square): Result<Square, Refusal> =>
  stillOn(standing, square).mBind(allowed => refusesOtherSide(standing, allowed));

const reachedFrom = ({placed, moves}: Standing, from: Square): readonly Square[] =>
  [...pieces.reach(placed, from), ...enPassant.openTo(placed, moves, from).map(square => [square]).orElse([])];

const withinReach = (standing: Standing, move: Move): Result<Move, Refusal> =>
  placement.pieceOn(standing.placed, move.from)
    .map(({kind}): Result<Move, Refusal> =>
      reachedFrom(standing, move.from).includes(move.to) ? success(move) : failure({type: 'outOfReach', kind}))
    .orElse(success(move));

const canCastle = ({placed, moves, turn}: Standing, castle: Castle): boolean => {
  const {king, between, kingStandsOn} = castle;
  return castlingRights.holds(placed, moves, castle)
    && between.every(square => not(placed.has(square)))
    && kingStandsOn.every(to => not(check.isOn(placement.moved(placed, {from: king.from, to}), turn)));
};

const movesAsPieceMay = (standing: Standing, move: Move): Result<Move, Refusal> =>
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
    .mBind(() => movesAsPieceMay(standing, move))
    .mBind(allowed => keepsItsKingSafe(standing, allowed));

const hasMove = (standing: Standing): boolean => {
  const {placed, turn} = standing;
  return [...placed].some(([from, {side}]) => side === turn
    && reachedFrom(standing, from).some(to => keepsItsKingSafe(standing, {from, to}).isSuccess));
};

const offers = (standing: GameStanding, move: Move): boolean => judge(standing, move).isSuccess;

const reasonFor = (refusal: Refusal): string => unions.caseOf(refusal, {
  gameOver: (): string => 'The game is over, so no piece can move.',
  otherSidesPiece: ({side}): string =>
    `That piece is ${pieces.sideNamed(side)}’s, and it is ${pieces.sideNamed(pieces.otherSide(side))}’s move.`,
  outOfReach: (refused): string => `That move was turned away. ${pieces.ruleOf(refused.kind)}`,
  cannotCastle: (): string => 'That move was turned away. '
    + 'To castle, the king and that rook must not have moved, the squares between them must be empty, '
    + 'and the king must not be in check or cross an attacked square.',
  staysInCheck: (): string =>
    'That move was turned away. Your king is in check, and that move does not end the check.',
  exposesKing: (): string => 'That move was turned away. It would leave your own king attacked.'
});

export const arbiter = {pickUp, judge, offers, hasMove, reasonFor};
