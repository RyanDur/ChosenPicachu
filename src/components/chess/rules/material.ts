import {empty, not} from '@ryandur/sand';
import {Board, board, Kind, pieces, Side} from '../pieces';
import {squares} from '../squares';

const tooWeakAlone: readonly Kind[] = ['king', 'knight', 'bishop'];

const onOneShade = (placed: Board): boolean =>
  new Set(
    board.everyPiece(placed).filter(({kind}) => kind === 'bishop').map(({square}) => squares.shadeOf(square))
  ).size === 1;

const onlyBishopsOnOneShade = (placed: Board): boolean =>
  board.everyPiece(placed).every(({kind}) => kind === 'king' || kind === 'bishop') && onOneShade(placed);

const isTooLittle = (placed: Board): boolean =>
  board.everyPiece(placed).every(({kind}) => tooWeakAlone.includes(kind))
    && (board.everyPiece(placed).length <= 3 || onlyBishopsOnOneShade(placed));

const kindsBesideKing = (placed: Board, side: Side): readonly Kind[] =>
  board.piecesOf(placed, side).filter(({kind}) => kind !== 'king').map(({kind}) => kind);

const isOneKnight = (kinds: readonly Kind[]): boolean => kinds.length === 1 && kinds[0] === 'knight';

// a lone knight, or bishops on one shade, give checkmate only when a piece of the other side shuts its own king in
const canGiveCheckmate = (placed: Board, side: Side): boolean => {
  const own = kindsBesideKing(placed, side);
  const others = kindsBesideKing(placed, pieces.otherSide(side));
  if (empty(own)) return false;
  if (isOneKnight(own)) return others.some(kind => kind !== 'queen');
  if (own.every(kind => kind === 'bishop'))
    return not(onOneShade(placed)) || others.some(kind => kind === 'knight' || kind === 'pawn');
  return true;
};

export const material = {isTooLittle, canGiveCheckmate};
