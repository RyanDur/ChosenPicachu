import {maybe} from '@ryandur/sand';

const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const;
const ranks = [1, 2, 3, 4, 5, 6, 7, 8] as const;

type File = typeof files[number];
type Rank = typeof ranks[number];

export type Square = `${File}${Rank}`;
export type Shade = 'light' | 'dark';
export type Step = 'left' | 'right' | 'up' | 'down';

const named = (file: File, rank: Rank): Square => `${file}${rank}`;

const inOrder: readonly Square[] = files.flatMap(file => ranks.map(rank => named(file, rank)));

const across = ranks.length;
const lastPlace = across - 1;

type Place = {readonly row: number; readonly column: number};

const placeOf = (square: Square): Place => {
  const at = inOrder.indexOf(square);
  return {row: Math.floor(at / across), column: at % across};
};

const shadeOf = (square: Square): Shade => {
  const {row, column} = placeOf(square);
  return (row + column) % 2 === 0 ? 'dark' : 'light';
};

const kept = (place: number): number => Math.min(lastPlace, Math.max(0, place));

const moves: Record<Step, Place> = {
  left: {row: 0, column: -1},
  right: {row: 0, column: 1},
  up: {row: -1, column: 0},
  down: {row: 1, column: 0}
};

const stepped = (square: Square, step: Step): Square => {
  const {row, column} = placeOf(square);
  const by = moves[step];
  return maybe(inOrder[kept(row + by.row) * across + kept(column + by.column)]).orElse(square);
};

export const squares = {inOrder, shadeOf, stepped};
