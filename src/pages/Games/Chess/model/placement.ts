import {maybe, Maybe, not} from '@ryandur/sand';
import {Rank, Square, squares} from './squares';
import {Kind, Piece, pieces, Promoted, Side} from './pieces';
import {Castle, castles} from './castles';

export type Placement = ReadonlyMap<Square, Piece>;

export type Move = {readonly from: Square; readonly to: Square; readonly becomes?: Promoted};

export type OnASquare = {
  named: () => string;
  whenOccupied: <T>(draw: (piece: Piece) => T) => T | null;
};

const backRow: readonly Kind[] = ['rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook'];

const lineUp = (side: Side, rank: Rank, kindAt: (at: number) => Kind): readonly (readonly [Square, Piece])[] =>
  squares.onRank(rank).map((square, at) => [square, {side, kind: kindAt(at)}]);

const starting: Placement = new Map([
  ...lineUp('white', 1, at => backRow[at]),
  ...lineUp('white', 2, () => 'pawn'),
  ...lineUp('black', 7, () => 'pawn'),
  ...lineUp('black', 8, at => backRow[at])
]);

const pieceOn = (placed: Placement, square: Square): Maybe<Piece> => maybe(placed.get(square));

const startsOn = ({side, kind}: Piece, square: Square): boolean =>
  pieceOn(starting, square).map(first => first.side === side && first.kind === kind).orElse(false);

const on = (placed: Placement, square: Square): OnASquare => {
  const standing = pieceOn(placed, square);
  return {
    named: () => `${square}, ${standing.map(pieces.named).orElse('empty')}`,
    whenOccupied: draw => standing.map(draw).orNull()
  };
};

const promoted = (piece: Piece, {becomes}: Move): Piece =>
  maybe(becomes).map((kind): Piece => ({...piece, kind})).orElse(piece);

const carried = (placed: Placement, move: Move): Placement => new Map([
  ...[...placed].filter(([square]) => square !== move.from && square !== move.to),
  ...pieceOn(placed, move.from)
    .map((piece): (readonly [Square, Piece])[] => [[move.to, promoted(piece, move)]])
    .orElse([])
]);

const isPawn = (placed: Placement, square: Square): boolean =>
  pieceOn(placed, square).map(({kind}) => kind === 'pawn').orElse(false);

const takenInPassing = (placed: Placement, {from, to}: Move): Maybe<Square> => {
  const {row, column} = squares.distanceBack(from, to);
  return maybe(isPawn(placed, from) && row !== 0 && not(placed.has(to)) ? to : undefined)
    .mBind(empty => squares.awayFrom(empty, {row: 0, column}));
};

const takesInPassing = (placed: Placement, move: Move): boolean =>
  takenInPassing(placed, move).map(() => true).orElse(false);

const takes = (placed: Placement, move: Move): boolean => placed.has(move.to) || takesInPassing(placed, move);

const without = (placed: Placement, taken: Maybe<Square>): Placement =>
  taken.map((gone): Placement => new Map([...placed].filter(([square]) => square !== gone))).orElse(placed);

const castleMadeBy = (placed: Placement, move: Move): Maybe<Castle> =>
  pieceOn(placed, move.from).mBind(piece => castles.madeBy(piece, move));

const everyPieceMoved = (placed: Placement, move: Move): readonly Move[] =>
  [move, ...castleMadeBy(placed, move).map(({rook}): readonly Move[] => [rook]).orElse([])];

const moved = (placed: Placement, move: Move): Placement =>
  everyPieceMoved(placed, move).reduce(carried, without(placed, takenInPassing(placed, move)));

export const placement = {
  starting, pieceOn, startsOn, isPawn, on, takenInPassing, takesInPassing, takes, castleMadeBy, everyPieceMoved, moved
};
