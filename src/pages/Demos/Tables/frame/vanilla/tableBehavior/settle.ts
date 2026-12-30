import {not, has} from '@ryandur/sand';
import {ColumnShove, RowShove, Settling} from '@components/DragSortableTable/model';
import {MountedTable} from './tableState';

const columnCells = (mounted: MountedTable, column: string): HTMLTableCellElement[] => {
  const at = mounted.order().indexOf(column);
  return [...mounted.table.rows].map(row => row.cells[at]);
};

type ShoveDirection = ColumnShove['toward'] | RowShove['toward'];

type Motion = 'carried' | 'settling' | `shoved-${ShoveDirection}`;

const shoveOf: {[T in ShoveDirection]: `shoved-${T}`} = {start: 'shoved-start', end: 'shoved-end', up: 'shoved-up', down: 'shoved-down'};
const shoves = Object.values(shoveOf);
const traces: readonly Motion[] = ['settling', ...shoves];
const motions: readonly Motion[] = ['carried', ...traces];

const isWearing = (cell: Element, motion: Motion): boolean => cell.matches(`[data-motions~="${motion}"]`);

const changeMotion = (
  cell: Element,
  {on = [], off = []}: {on?: readonly Motion[]; off?: readonly Motion[]}
): void => {
  const wearing = motions.filter(motion =>
    on.includes(motion) || (isWearing(cell, motion) && not(off.includes(motion))));
  cell.classList.remove('paper-in-motion', ...motions);
  cell.removeAttribute('data-motions');
  if (has(wearing)) {
    cell.classList.add('paper-in-motion', ...wearing);
    cell.setAttribute('data-motions', wearing.join(' '));
  }
};

const undressed = (cells: readonly HTMLTableCellElement[]): void =>
  cells.forEach(cell => {
    changeMotion(cell, {off: traces});
    ['--settle-x', '--settle-y', '--settle-drift-x', '--settle-drift-y'].forEach(property => cell.style.removeProperty(property));
    cell.style.removeProperty('--shoved-by');
  });

const untraced = ({table}: MountedTable): void =>
  undressed([...table.rows].flatMap(row => [...row.cells])
    .filter(cell => traces.some(trace => isWearing(cell, trace))));

const untilSettled = (cells: readonly HTMLTableCellElement[]): void =>
  cells[0]?.addEventListener('animationend', () => undressed(cells), {once: true});

const settling = (cells: readonly HTMLTableCellElement[], from: Settling): void => {
  cells.forEach(cell => {
    cell.style.setProperty('--settle-x', `${from.seat.x}px`);
    cell.style.setProperty('--settle-y', `${from.seat.y}px`);
    cell.style.setProperty('--settle-drift-x', `${from.drift.x}px`);
    cell.style.setProperty('--settle-drift-y', `${from.drift.y}px`);
    changeMotion(cell, {on: ['settling']});
  });
  untilSettled(cells);
};

const shoving = (cells: readonly HTMLTableCellElement[], {toward, by}: ColumnShove | RowShove): void => {
  cells.forEach(cell => {
    cell.style.setProperty('--shoved-by', `${by}px`);
    changeMotion(cell, {off: shoves, on: [shoveOf[toward]]});
  });
  untilSettled(cells);
};

const column = (mounted: MountedTable, name: string, from: Settling): void =>
  settling(columnCells(mounted, name), from);

const row = ({lanes}: MountedTable, key: string, from: Settling): void =>
  settling([...(lanes.get(key)?.cells ?? [])], from);

const shoveColumns = (mounted: MountedTable, columns: readonly string[], shove: ColumnShove): void =>
  columns.forEach(column => shoving(columnCells(mounted, column), shove));

const shoveRows = ({lanes}: MountedTable, rows: readonly string[], shove: RowShove): void =>
  rows.forEach(row => shoving([...(lanes.get(row)?.cells ?? [])], shove));

export const settle = {
  columnCells,
  changeMotion,
  isWearing,
  untraced,
  column,
  row,
  shoveColumns,
  shoveRows
};
