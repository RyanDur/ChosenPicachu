import {maybe} from '@ryandur/sand';
import {looks, tableReads, TableState, TableView} from '@components/DragSortableTable/model';
import {MountedTable, mountedTable} from '../tableBehavior';

type CellLook = {
  readonly states: ReturnType<typeof looks.motionStates>;
  readonly placement: ReturnType<typeof looks.placement>;
};

const motions = [
  'paper-in-motion', 'carried', 'settling', 'shoved-start', 'shoved-end', 'shoved-up', 'shoved-down'
] as const;

const headerLook = (view: TableView, column: string): CellLook => {
  const {settlingFrom, shoved} = tableReads.columnTraces(column)(view);
  return {
    states: looks.motionStates(tableReads.columnHeld(column)(view), settlingFrom, shoved),
    placement: looks.placement({
      seat: tableReads.seatOfColumn(column)(view),
      drift: tableReads.driftOfColumn(column)(view),
      settlingFrom,
      shove: shoved
    })
  };
};

const cellLook = (view: TableView, column: string, row: string): CellLook => {
  const ofColumn = tableReads.columnTraces(column)(view);
  const ofRow = tableReads.rowTraces(row)(view);
  const settlingFrom = ofColumn.settlingFrom ?? ofRow.settlingFrom;
  const shove = ofColumn.shoved ?? ofRow.shoved;
  return {
    states: looks.motionStates(
      tableReads.columnHeld(column)(view) || tableReads.rowHeld(row)(view), settlingFrom, shove),
    placement: looks.placement({
      seat: tableReads.seatOfColumn(column)(view).or(() => tableReads.seatOfRow(row)(view)),
      drift: tableReads.driftOfColumn(column)(view).or(() => tableReads.driftOfRow(row)(view)),
      settlingFrom,
      shove
    })
  };
};

const wear = (cell: HTMLTableCellElement, {states, placement}: CellLook): void => {
  motions.forEach(motion => cell.classList.toggle(motion, states.includes(motion)));
  Object.entries(placement).forEach(([property, length]) =>
    cell.style.setProperty(property, maybe(length).map(String).orElse('')));
};

const dress = ({table, lanes, columns, order, standing}: MountedTable, state: TableState): void => {
  const view: TableView = {state, columns: columns(), rows: standing().map(key => ({key, values: {}}))};
  const names = order();
  mountedTable.columnHeaders(table).forEach(header =>
    wear(header, headerLook(view, mountedTable.columnOfHeader(header))));
  lanes.forEach((lane, row) =>
    names.forEach((column, at) => wear(lane.cells[at], cellLook(view, column, row))));
};

export const cellMotion = {dress};
