import {maybe, Maybe} from '@ryandur/sand';

const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const;
const ranks = [1, 2, 3, 4, 5, 6, 7, 8] as const;

type BoardFile = typeof files[number];
export type Rank = typeof ranks[number];

export type Square = `${BoardFile}${Rank}`;
export type Shade = 'light' | 'dark';
export type Step = 'left' | 'right' | 'up' | 'down';
export type Direction = Step | 'upLeft' | 'upRight' | 'downLeft' | 'downRight';

const named = (file: BoardFile, rank: Rank): Square => `${file}${rank}`;

const rows: readonly (readonly Square[])[] = files.map(file => ranks.map(rank => named(file, rank)));

const inOrder: readonly Square[] = rows.flat();

const onRank = (rank: Rank): readonly Square[] => files.map(file => named(file, rank));

const across = ranks.length;
const lastIndex = across - 1;

export type RowAndColumn = {readonly row: number; readonly column: number};

const rowAndColumnOf = (square: Square): RowAndColumn => {
  const at = inOrder.indexOf(square);
  return {row: Math.floor(at / across), column: at % across};
};

const shadeOf = (square: Square): Shade => {
  const {row, column} = rowAndColumnOf(square);
  return (row + column) % 2 === 0 ? 'dark' : 'light';
};

const kept = (index: number): number => Math.min(lastIndex, Math.max(0, index));

const stepDistances: Record<Step, RowAndColumn> = {
  left: {row: 0, column: -1},
  right: {row: 0, column: 1},
  up: {row: -1, column: 0},
  down: {row: 1, column: 0}
};

const stepped = (square: Square, step: Step): Square => {
  const {row, column} = rowAndColumnOf(square);
  const by = stepDistances[step];
  return maybe(inOrder[kept(row + by.row) * across + kept(column + by.column)]).orElse(square);
};

const directionDistances: Record<Direction, RowAndColumn> = {
  ...stepDistances,
  upLeft: {row: -1, column: -1},
  upRight: {row: -1, column: 1},
  downLeft: {row: 1, column: -1},
  downRight: {row: 1, column: 1}
};

const squareAt = ({row, column}: RowAndColumn): Maybe<Square> =>
  maybe(rows[row]).mBind(squaresInRow => maybe(squaresInRow[column]));

const awayFrom = (square: Square, by: RowAndColumn): Maybe<Square> => {
  const {row, column} = rowAndColumnOf(square);
  return squareAt({row: row + by.row, column: column + by.column});
};

const lineFrom = (square: Square, direction: Direction): readonly Square[] =>
  awayFrom(square, directionDistances[direction])
    .map((next): readonly Square[] => [next, ...lineFrom(next, direction)])
    .orElse([]);

const distanceBack = (from: Square, to: Square): RowAndColumn => {
  const departed = rowAndColumnOf(from);
  const landed = rowAndColumnOf(to);
  return {row: departed.row - landed.row, column: departed.column - landed.column};
};

export const squares = {inOrder, onRank, shadeOf, stepped, directionDistances, awayFrom, lineFrom, distanceBack};
