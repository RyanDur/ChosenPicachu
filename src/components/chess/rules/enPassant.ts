import {maybe, Maybe} from '@ryandur/sand';
import {Square, squares} from '../squares';
import {Move} from '../move';
import {Placement, placement} from './placement';
import {reach} from './reach';

const squarePassedOver = (placed: Placement, {from, to}: Move): Maybe<Square> => {
  const {column} = squares.distanceBack(from, to);
  return placement.pieceOn(placed, to)
    .mBind(({kind}) => maybe(kind === 'pawn' && Math.abs(column) === 2 ? column / 2 : undefined))
    .mBind(halfway => squares.awayFrom(to, {row: 0, column: halfway}));
};

const openTo = (placed: Placement, moves: readonly Move[], from: Square): Maybe<Square> =>
  maybe(moves[moves.length - 1])
    .mBind(last => squarePassedOver(placed, last)
      .mBind(passedOver => {
        const oneStepPlacement = placement.moved(placed, {from: last.to, to: passedOver});
        const takes = placement.isPawn(placed, from) && reach.of(oneStepPlacement, from).includes(passedOver);
        return maybe(takes ? passedOver : undefined);
      }));

export const enPassant = {openTo};
