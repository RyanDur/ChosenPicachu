import {CellOffset} from './cellOffset';
import {columnResizes} from './columnResizes';
import {ColumnDrag, RowDrag, drags} from './drags';
import {Report} from './report';
import {maybe, Maybe, not} from '@ryandur/sand';
import {shares} from './shares';
import {TableColumn, ColumnLabel, TableView} from './tableState';
import {survey} from './survey';
import {CellMotion} from './traces';

const order = ({columns}: TableView): readonly string[] => columns.map(({name}) => name);
const standing = ({rows}: TableView): readonly string[] => rows.map(({key}) => key);
const columns = ({columns}: TableView): readonly TableColumn<ColumnLabel>[] => columns;

const columnNamed = (name: string) => ({columns}: TableView): Maybe<TableColumn<ColumnLabel>> =>
  maybe(columns.find(column => column.name === name));

const unknownColumn = (name: string): TableColumn<ColumnLabel> => ({name, data: {label: name}});

const widthOfColumn = (name: string) => ({state}: TableView): Maybe<number> =>
  maybe(state.widths).mBind(widths => maybe(widths[name]));

const namedShareOfColumn = (name: string) => ({state}: TableView): Maybe<number> =>
  columnResizes.namedShare(state, name);

const positionOfColumn = (name: string) => (view: TableView): number => order(view).indexOf(name);

const positionOfRow = (key: string) => (view: TableView): number => standing(view).indexOf(key);

const columnCount = ({columns}: TableView): number => columns.length;
const rowCount = ({rows}: TableView): number => rows.length;

const columnTravels = (name: string) => (view: TableView): boolean =>
  not(survey.anchored(positionOfColumn(name)(view), columnCount(view)));

const neighborOfColumn = (name: string) => (view: TableView): string => shares.neighborOf(order(view), name);

const columnDrag = (name: string) => ({state}: TableView): Maybe<ColumnDrag> => drags.ofColumn(state, name);

const rowDrag = (key: string) => ({state}: TableView): Maybe<RowDrag> => drags.ofRow(state, key);

const columnGripped = (name: string) => ({state}: TableView): boolean => columnResizes.pointerHolds(state, name);

const report = ({state}: TableView): Maybe<Report> => maybe(state.report);

const carriedAt = (view: TableView, held: Maybe<ColumnDrag | RowDrag>): CellOffset | undefined =>
  held.map(() => drags.carriedOffset(view.state, order(view), standing(view))).orElse(undefined);

const motionOfColumn = (name: string) => (view: TableView): CellMotion =>
  ({...view.state.columnTraces[name], carriedAt: carriedAt(view, columnDrag(name)(view))});

const motionOfRow = (key: string) => (view: TableView): CellMotion =>
  ({...view.state.rowTraces[key], carriedAt: carriedAt(view, rowDrag(key)(view))});

const motionOfCell = (column: string, row: string) => (view: TableView): CellMotion => {
  const ofColumn = motionOfColumn(column)(view);
  const ofRow = motionOfRow(row)(view);
  return {
    carriedAt: ofColumn.carriedAt ?? ofRow.carriedAt,
    settlingFrom: ofColumn.settlingFrom ?? ofRow.settlingFrom,
    shoved: ofColumn.shoved ?? ofRow.shoved
  };
};

const columnOffsetIn = (name: string, order: readonly string[]) => (view: TableView): Maybe<CellOffset> =>
  columnDrag(name)(view).map(() => drags.carriedOffset(view.state, order, standing(view)));

const rowOffsetIn = (key: string, standing: readonly string[]) => (view: TableView): Maybe<CellOffset> =>
  rowDrag(key)(view).map(() => drags.carriedOffset(view.state, order(view), standing));

export const tableReads = {
  order,
  standing,
  columns,
  columnNamed,
  unknownColumn,
  widthOfColumn,
  namedShareOfColumn,
  positionOfRow,
  columnCount,
  rowCount,
  columnTravels,
  neighborOfColumn,
  columnDrag,
  rowDrag,
  columnGripped,
  report,
  motionOfColumn,
  motionOfCell,
  columnOffsetIn,
  rowOffsetIn
};
