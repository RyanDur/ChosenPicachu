import {maybe} from '@ryandur/sand';
import {CellMotion, looks, tableReads, TableState, TableView} from '@components/DragSortableTable/model';
import {frameColumns, MountedTable, mountedTable} from '../tableBehavior';

const wear = (cell: HTMLTableCellElement, motion: CellMotion): void => {
  const states = looks.motionStates(motion);
  looks.motions.forEach(state => cell.classList.toggle(state, states.includes(state)));
  Object.entries(looks.placement(motion)).forEach(([property, length]) =>
    cell.style.setProperty(property, maybe(length).map(String).orElse('')));
};

const dress = ({table, lanes, columns, standing}: MountedTable, state: TableState): void => {
  const view: TableView = {state, columns: columns(), rows: standing().map(key => ({key, values: {}}))};
  const names = frameColumns.shown(table);
  mountedTable.columnHeaders(table).forEach(header =>
    wear(header, tableReads.motionOfColumn(mountedTable.columnOfHeader(header))(view)));
  lanes.forEach((lane, row) =>
    names.forEach((column, at) => wear(lane.cells[at], tableReads.motionOfCell(column, row)(view))));
};

export const cellMotion = {dress};
