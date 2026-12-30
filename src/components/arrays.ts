import {maybe, not} from '@ryandur/sand';

const empty = <T>(list: T[] = []): boolean =>
  not(list.length);
const has = <T>(list: T[] = []) =>
  not(empty(list));

const removeFrom = <T>(list: readonly T[], itemToRemove: T) => {
  const index = list.indexOf(itemToRemove);
  return [...list.slice(0, index), ...list.slice(index + 1)];
};

const insertAt = <T>(
  index: number,
  item: T,
  list: readonly T[]
): T[] => [...list.slice(0, index), item, ...list.slice(index)];

const moveToIndex = <T>(
  index: number,
  item: T,
  list: readonly T[]
): T[] =>
  list.includes(item) ? insertAt(index, item, removeFrom(list, item)) : [...list];

const removeFromGrid = <T>(
  item: T,
  grid: T[][]
): T[][] => grid
  .map(row => row.includes(item) ? removeFrom(row, item) : row)
  .filter(has);

const addToGrid = <T>(
  row: number,
  column: number,
  item: T,
  grid: T[][]
) => {
  const safeRow = row < 0 ? 0 : row;
  const currentRow = maybe(grid[safeRow]).orElse<T[]>([]);
  if (empty(currentRow)) {
    return insertAt(safeRow, [item], grid);
  }
  const newGrid = removeFrom(grid, currentRow);
  const newRow = insertAt(column, item, currentRow);
  return insertAt(safeRow, newRow, newGrid);

};

const moveToRowColumn = <T>(
  row: number,
  column: number,
  item: T,
  grid: T[][]
) => addToGrid(row, column, item, removeFromGrid(item, grid));

export const arrays = {
  removeFrom,
  insertAt,
  moveToIndex,
  removeFromGrid,
  moveToRowColumn,
  addToGrid
};
