import {failure, Maybe, not, nothing, Result, some, success} from '@ryandur/sand';
import {unions} from '@components/unions';
import {Square} from '../squares';
import {board, Kind, pieces, Side} from '../pieces';
import {Castle} from './castles';
import {castlingRights} from './castlingRights';
import {Move} from '../move';
import {placement} from './placement';
import {enPassant} from './enPassant';
import {check} from './check';
import {material} from './material';
import {positions} from './positions';
import {quietMoves} from './quietMoves';
import {GameStanding, Standing} from './standing';

type GameOver = {readonly type: 'gameOver'};
type OtherSidesPiece = {readonly type: 'otherSidesPiece'; readonly side: Side};
type OutOfReach = {readonly type: 'outOfReach'; readonly kind: Kind};
type CannotCastle = {readonly type: 'cannotCastle'};
type StaysInCheck = {readonly type: 'staysInCheck'};
type ExposesKing = {readonly type: 'exposesKing'};

export type Refusal = GameOver | OtherSidesPiece | OutOfReach | CannotCastle | StaysInCheck | ExposesKing;

export type Checkmated = {readonly type: 'checkmated'; readonly side: Side};
export type Stalemated = {readonly type: 'stalemated'};
type TooFewPieces = {readonly type: 'tooFewPieces'};
type FiftyMoves = {readonly type: 'fiftyMoves'};
type SeenFiveTimes = {readonly type: 'seenFiveTimes'};

export type BoardEnding = Checkmated | Stalemated | TooFewPieces | FiftyMoves | SeenFiveTimes;

const stillOn = ({over}: GameStanding, square: Square): Result<Square, Refusal> =>
  over ? failure({type: 'gameOver'}) : success(square);

const refusesOtherSide = ({placed, turn}: Standing, square: Square): Result<Square, Refusal> =>
  board.pieceOn(placed, square)
    .map(({side}): Result<Square, Refusal> =>
      side === turn ? success(square) : failure({type: 'otherSidesPiece', side}))
    .orElse(success(square));

const pickUp = (standing: GameStanding, square: Square): Result<Square, Refusal> =>
  stillOn(standing, square).mBind(allowed => refusesOtherSide(standing, allowed));

const reachedFrom = ({placed, moves}: Standing, from: Square): readonly Square[] =>
  [...pieces.reach(placed, from), ...enPassant.openTo(placed, moves, from).map(square => [square]).orElse([])];

const withinReach = (standing: Standing, move: Move): Result<Move, Refusal> =>
  board.pieceOn(standing.placed, move.from)
    .map(({kind}): Result<Move, Refusal> =>
      reachedFrom(standing, move.from).includes(move.to) ? success(move) : failure({type: 'outOfReach', kind}))
    .orElse(success(move));

const canCastle = ({placed, moves, turn}: Standing, castle: Castle): boolean => {
  const {king, between, kingStandsOn} = castle;
  return castlingRights.holds(placed, moves, castle)
    && between.every(square => board.isEmpty(placed, square))
    && kingStandsOn.every(to => not(check.isLeftBy(placed, {from: king.from, to}, turn)));
};

const movesAsPieceMay = (standing: Standing, move: Move): Result<Move, Refusal> =>
  placement.castleMadeBy(standing.placed, move)
    .map((castle): Result<Move, Refusal> =>
      canCastle(standing, castle) ? success(move) : failure({type: 'cannotCastle'}))
    .orElse(withinReach(standing, move));

const keepsItsKingSafe = ({placed, turn}: Standing, move: Move): Result<Move, Refusal> => {
  if (not(check.isLeftBy(placed, move, turn))) return success(move);
  return failure({type: check.isOn(placed, turn) ? 'staysInCheck' : 'exposesKing'});
};

const judge = (standing: GameStanding, move: Move): Result<Move, Refusal> =>
  pickUp(standing, move.from)
    .mBind(() => movesAsPieceMay(standing, move))
    .mBind(allowed => keepsItsKingSafe(standing, allowed));

const hasMove = (standing: Standing): boolean => {
  const {placed, turn} = standing;
  return board.piecesOf(placed, turn).some(({square: from}) =>
    reachedFrom(standing, from).some(to => not(check.isLeftBy(placed, {from, to}, turn))));
};

const endingOf = (standing: Standing): Maybe<BoardEnding> => {
  const {placed, moves, turn} = standing;
  if (not(hasMove(standing)))
    return some<BoardEnding>(check.isOn(placed, turn) ? {type: 'checkmated', side: turn} : {type: 'stalemated'});
  if (material.isTooLittle(placed)) return some<BoardEnding>({type: 'tooFewPieces'});
  if (quietMoves.haveRunOut(moves)) return some<BoardEnding>({type: 'fiftyMoves'});
  return positions.timesSeen(moves) >= 5 ? some<BoardEnding>({type: 'seenFiveTimes'}) : nothing();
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

export const arbiter = {pickUp, judge, offers, hasMove, endingOf, reasonFor};
