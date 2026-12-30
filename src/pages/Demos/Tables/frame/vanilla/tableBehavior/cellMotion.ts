import {not, has} from '@ryandur/sand';
import {ColumnShove, RowShove, CellOffset} from '@components/DragSortableTable/model';
import {MountedTable, mountedTable} from './mountedTable';

type ShoveDirection = ColumnShove['toward'] | RowShove['toward'];

type Motion = 'carried' | 'settling' | `shoved-${ShoveDirection}`;

const shoveLook: {[T in ShoveDirection]: `shoved-${T}`} = {start: 'shoved-start', end: 'shoved-end', up: 'shoved-up', down: 'shoved-down'};
const shoves = Object.values(shoveLook);
const traces: readonly Motion[] = ['settling', ...shoves];
const motions: readonly Motion[] = ['carried', ...traces];

const isWearing = (cell: Element, motion: Motion): boolean => cell.matches(`[data-motions~="${motion}"]`);

const change = (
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
    change(cell, {off: traces});
    ['--settle-x', '--settle-y', '--settle-drift-x', '--settle-drift-y'].forEach(property => cell.style.removeProperty(property));
    cell.style.removeProperty('--shoved-by');
  });

const clearTraces = ({table}: MountedTable): void =>
  undressed([...table.rows].flatMap(row => [...row.cells])
    .filter(cell => traces.some(trace => isWearing(cell, trace))));

const undressAfterSettling = (cells: readonly HTMLTableCellElement[]): void =>
  cells[0]?.addEventListener('animationend', () => undressed(cells), {once: true});

const settling = (cells: readonly HTMLTableCellElement[], from: CellOffset): void => {
  cells.forEach(cell => {
    cell.style.setProperty('--settle-x', `${from.seat.x}px`);
    cell.style.setProperty('--settle-y', `${from.seat.y}px`);
    cell.style.setProperty('--settle-drift-x', `${from.drift.x}px`);
    cell.style.setProperty('--settle-drift-y', `${from.drift.y}px`);
    change(cell, {on: ['settling']});
  });
  undressAfterSettling(cells);
};

const shoving = (cells: readonly HTMLTableCellElement[], {toward, by}: ColumnShove | RowShove): void => {
  cells.forEach(cell => {
    cell.style.setProperty('--shoved-by', `${by}px`);
    change(cell, {off: shoves, on: [shoveLook[toward]]});
  });
  undressAfterSettling(cells);
};

const settleColumn = (mounted: MountedTable, name: string, from: CellOffset): void =>
  settling(mountedTable.columnCells(mounted, name), from);

const settleRow = ({lanes}: MountedTable, key: string, from: CellOffset): void =>
  settling([...(lanes.get(key)?.cells ?? [])], from);

const shoveColumns = (mounted: MountedTable, columns: readonly string[], shove: ColumnShove): void =>
  columns.forEach(column => shoving(mountedTable.columnCells(mounted, column), shove));

const shoveRows = ({lanes}: MountedTable, rows: readonly string[], shove: RowShove): void =>
  rows.forEach(row => shoving([...(lanes.get(row)?.cells ?? [])], shove));

export const cellMotion = {
  change,
  isWearing,
  clearTraces,
  settleColumn,
  settleRow,
  shoveColumns,
  shoveRows
};
