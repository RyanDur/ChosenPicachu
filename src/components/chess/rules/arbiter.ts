import {failure, maybe, Maybe, not, nothing, Result, some, success} from '@ryandur/sand';
import {Square} from '../squares';
import {board, pieces} from '../pieces';
import {Castle} from './castles';
import {castlingRights} from './castlingRights';
import {Move} from '../move';
import {placement} from './placement';
import {enPassant} from './enPassant';
import {check} from './check';
import {BoardEnding, Ending, RanOutOfTime, ToldEnding} from './ending';
import {GameState} from './gameState';
import {material} from './material';
import {positions} from './positions';
import {quietMoves} from './quietMoves';
import {Refusal} from './refusals';
import {Standing} from './standing';

export type OutsideRuling = {readonly ending?: ToldEnding; readonly judge?: 'server'};

const pickUp = ({placed, turn}: Standing, square: Square): Result<Square, Refusal> =>
  board.pieceOn(placed, square)
    .map(({side}): Result<Square, Refusal> =>
      side === turn ? success(square) : failure({type: 'otherSidesPiece', side}))
    .orElse(success(square));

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

const judge = (standing: Standing, move: Move): Result<Move, Refusal> =>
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

const offers = (standing: Standing, move: Move): boolean => judge(standing, move).isSuccess;

const stateOf = (standing: Standing, {ending, judge: decider}: OutsideRuling): GameState => maybe<Ending>(ending)
  .or(() => decider === 'server' ? nothing() : endingOf(standing))
  .map((decided): GameState => ({type: 'ended', ending: decided}))
  .orElse({type: 'inPlay', canClaimDraw: () => positions.timesSeen(standing.moves) >= 3});

const attackedKing = ({placed, turn}: Standing): Maybe<Square> => check.kingUnderAttack(placed, turn);

const ranOutOfTime = ({placed, turn}: Standing): RanOutOfTime =>
  ({type: 'ranOutOfTime', side: turn, isDrawn: not(material.canGiveCheckmate(placed, pieces.otherSide(turn)))});

export const arbiter = {stateOf, attackedKing, ranOutOfTime, pickUp, judge, offers, hasMove};
