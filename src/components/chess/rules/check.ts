import {maybe, Maybe} from '@ryandur/sand';
import {Square} from '../squares';
import {Side} from '../pieces';
import {Placement} from './placement';
import {reach} from './reach';

const kingOf = (placed: Placement, side: Side): Maybe<Square> =>
  maybe([...placed].find(([, piece]) => piece.kind === 'king' && piece.side === side)).map(([square]) => square);

const isReached = (placed: Placement, square: Square): boolean =>
  [...placed.keys()].some(from => reach.of(placed, from).includes(square));

const kingUnderAttack = (placed: Placement, side: Side): Maybe<Square> =>
  kingOf(placed, side).mBind(king => maybe(king, square => isReached(placed, square)));

const isOn = (placed: Placement, side: Side): boolean =>
  kingUnderAttack(placed, side).map(() => true).orElse(false);

export const check = {isOn, kingUnderAttack};
