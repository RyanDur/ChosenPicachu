import {Maybe, maybe} from '@ryandur/sand';
import {ColumnLabel, Report, TableColumn, TableStore} from '@components/DragSortableTable/model';
import {Measures} from '@components/market/lookbacks';

export type MountedTable = {
  store: TableStore;
  columns: () => readonly TableColumn<ColumnLabel>[];
  rows: () => readonly Measures[];
  order: () => readonly string[];
  standing: () => readonly string[];
  report: (said: Maybe<Report>) => void;
  table: HTMLTableElement;
  body: HTMLTableSectionElement;
  lanes: ReadonlyMap<string, HTMLTableRowElement>;
};

export type TableSource = {
  readonly columns: () => readonly TableColumn<ColumnLabel>[];
  readonly rows: () => readonly Measures[];
};

export type Reconciler = (before: readonly TableColumn<ColumnLabel>[]) => void;

const columnOfHeader = (th: Element): string => maybe(th.getAttribute('data-column')).either(
  column => column,
  () => {
    throw new Error(`a sortable table’s header names no column: ${th.outerHTML.slice(0, th.outerHTML.indexOf('>') + 1)}`);
  });

const columnHeaders = (table: HTMLTableElement): HTMLTableCellElement[] =>
  maybe(table.tHead)
    .map(head => [...head.rows].flatMap(row => [...row.cells]).filter(cell => cell.tagName === 'TH'))
    .orElse([]);

const columnHeaderOf = (table: HTMLTableElement, column: string): Maybe<HTMLTableCellElement> =>
  maybe(columnHeaders(table).find(header => header.dataset.column === column));

const columnCells = (mounted: MountedTable, column: string): HTMLTableCellElement[] => {
  const at = mounted.order().indexOf(column);
  return [...mounted.table.rows].map(row => row.cells[at]);
};

export const mountedTable = {
  columnCells,
  columnOfHeader,
  columnHeaderOf,
  columnHeaders
};
