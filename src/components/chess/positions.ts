import {maybe, Maybe} from '@ryandur/sand';
import {Square} from './squares';
import {pieces} from './pieces';
import {Move} from './move';
import {placement} from './placement';
import {castlingRights} from './castlingRights';
import {passing} from './passing';
import {arbiter, Standing} from './arbiter';

type Seen = {readonly standing: Standing; readonly positions: readonly string[]};

const squareTakenInPassing = (standing: Standing): Maybe<Square> => {
  const {placed, moves} = standing;
  return maybe([...placed.keys()].flatMap((from): readonly Square[] => passing.openTo(placed, moves, from)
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

const seenAfter = ({standing, positions: before}: Seen, move: Move): Seen => {
  const now = after(standing, move);
  return {standing: now, positions: [...before, described(now)]};
};

const timesSeen = (moves: readonly Move[]): number => {
  const {standing, positions: all} = moves.reduce(seenAfter, {standing: start, positions: [described(start)]});
  const now = described(standing);
  return all.filter(position => position === now).length;
};

export const positions = {timesSeen};
