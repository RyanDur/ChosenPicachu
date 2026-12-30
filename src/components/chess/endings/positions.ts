import {maybe, Maybe} from '@ryandur/sand';
import {Square} from '../squares';
import {pieces} from '../pieces';
import {Move} from '../move';
import {placement, castlingRights, enPassant, arbiter, Standing} from '../rules';

type PositionHistory = {readonly standing: Standing; readonly positions: readonly string[]};

const squareTakenInPassing = (standing: Standing): Maybe<Square> => {
  const {placed, moves} = standing;
  return maybe([...placed.keys()].flatMap((from): readonly Square[] => enPassant.openTo(placed, moves, from)
    .map((to): readonly Square[] => arbiter.offers({...standing, over: false}, {from, to}) ? [to] : [])
    .orElse([]))[0]);
};

const described = (standing: Standing): string => {
  const {placed, moves, turn} = standing;
  return [
    turn,
    ...[...placed].map(([square, piece]) => `${square} ${pieces.named(piece)}`).sort(),
    ...castlingRights.heldBy(placed, moves).map(({side, wing}) => `${side} may castle on the ${wing}’s side`),
    squareTakenInPassing(standing).orElse('')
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
