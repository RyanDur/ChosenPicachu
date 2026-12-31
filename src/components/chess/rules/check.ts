import {maybe, Maybe} from '@ryandur/sand';
import {Square} from '../squares';
import {Move} from '../move';
import {Board, board, pieces, Side} from '../pieces';
import {placement} from './placement';

const kingOf = (placed: Board, side: Side): Maybe<Square> =>
  maybe(board.piecesOf(placed, side).find(({kind}) => kind === 'king')).map(({square}) => square);

const isReached = (placed: Board, square: Square): boolean =>
  board.everyPiece(placed).some(({square: from}) => pieces.reach(placed, from).includes(square));

const kingUnderAttack = (placed: Board, side: Side): Maybe<Square> =>
  kingOf(placed, side).mBind(king => maybe(king, square => isReached(placed, square)));

const isOn = (placed: Board, side: Side): boolean =>
  kingUnderAttack(placed, side).map(() => true).orElse(false);

const isLeftBy = (placed: Board, move: Move, side: Side): boolean => isOn(placement.moved(placed, move), side);

export const check = {isOn, isLeftBy, kingUnderAttack};
