import {maybe, Maybe} from '@ryandur/sand';
import {Square} from '../squares';
import {Move} from '../move';
import {pieces, Placement, Side} from '../pieces';
import {placement} from './placement';

const kingOf = (placed: Placement, side: Side): Maybe<Square> =>
  maybe([...placed].find(([, piece]) => piece.kind === 'king' && piece.side === side)).map(([square]) => square);

const isReached = (placed: Placement, square: Square): boolean =>
  [...placed.keys()].some(from => pieces.reach(placed, from).includes(square));

const kingUnderAttack = (placed: Placement, side: Side): Maybe<Square> =>
  kingOf(placed, side).mBind(king => maybe(king, square => isReached(placed, square)));

const isOn = (placed: Placement, side: Side): boolean =>
  kingUnderAttack(placed, side).map(() => true).orElse(false);

const isLeftBy = (placed: Placement, move: Move, side: Side): boolean => isOn(placement.moved(placed, move), side);

export const check = {isOn, isLeftBy, kingUnderAttack};
