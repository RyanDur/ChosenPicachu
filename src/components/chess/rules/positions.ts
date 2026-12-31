import {maybe, Maybe} from '@ryandur/sand';
import {Square} from '../squares';
import {board, pieces} from '../pieces';
import {Move} from '../move';
import {castlingRights} from './castlingRights';
import {check} from './check';
import {enPassant} from './enPassant';
import {placement} from './placement';
import {Standing} from './standing';

type PositionHistory = {readonly standing: Standing; readonly positions: readonly string[]};

const squareTakenEnPassant = (standing: Standing): Maybe<Square> => {
  const {placed, moves, turn} = standing;
  return maybe(board.everyPiece(placed)
    .flatMap(({square: from}): readonly Square[] => enPassant.openTo(placed, moves, from)
      .map((to): readonly Square[] => check.isLeftBy(placed, {from, to}, turn) ? [] : [to])
      .orElse([]))[0]);
};

const described = (standing: Standing): string => {
  const {placed, moves, turn} = standing;
  return [
    turn,
    ...board.everyPiece(placed).map(piece => `${piece.square} ${pieces.named(piece)}`).sort(),
    ...castlingRights.heldBy(placed, moves).map(({side, wing}) => `${side} may castle on the ${wing}’s side`),
    squareTakenEnPassant(standing).orElse('')
  ].join();
};

const after = ({placed, moves, turn}: Standing, move: Move): Standing =>
  ({placed: placement.moved(placed, move), moves: [...moves, move], turn: pieces.otherSide(turn)});

const start: Standing = {placed: placement.starting, moves: [], turn: 'white'};

const historyAfter = ({standing, positions: before}: PositionHistory, move: Move): PositionHistory => {
  const now = after(standing, move);
  return {standing: now, positions: [...before, described(now)]};
};

const timesSeen = (moves: readonly Move[]): number => {
  const {standing, positions: all} = moves.reduce(historyAfter, {standing: start, positions: [described(start)]});
  const now = described(standing);
  return all.filter(position => position === now).length;
};

export const positions = {timesSeen};
