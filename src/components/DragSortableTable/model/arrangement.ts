import {has, Maybe, not} from '@ryandur/sand';
import {array} from '@components/arrays';
import {unions} from '@components/unions';
import {Direction, SortKey, sorting} from './sorting';
import type {Sort} from './table-state';

export type Arrangement = {
  readonly columns: readonly string[];
  readonly rows: readonly string[];
  readonly sort?: Sort;
};

export type ArrangementAction =
  | {readonly type: 'columnMoved'; readonly column: string; readonly to: number}
  | {readonly type: 'rowMoved'; readonly row: string; readonly to: number; readonly standing: readonly string[]}
  | {readonly type: 'sorted'; readonly column: string; readonly direction: Maybe<Direction>}
  | {readonly type: 'columnsGiven'; readonly columns: readonly string[]}
  | {readonly type: 'rowsGiven'; readonly rows: readonly string[]}
  | {readonly type: 'arrived'; readonly keys: readonly string[]};

const columnMoved = (column: string, to: number): ArrangementAction => ({type: 'columnMoved', column, to});
const rowMoved = (row: string, to: number, standing: readonly string[]): ArrangementAction => ({type: 'rowMoved', row, to, standing});
const sorted = (column: string, direction: Maybe<Direction>): ArrangementAction => ({type: 'sorted', column, direction});
const columnsGiven = (columns: readonly string[]): ArrangementAction => ({type: 'columnsGiven', columns});
const rowsGiven = (rows: readonly string[]): ArrangementAction => ({type: 'rowsGiven', rows});
const arrived = (keys: readonly string[]): ArrangementAction => ({type: 'arrived', keys});

const of = (columns: readonly string[], rows: readonly string[] = []): Arrangement =>
  ({columns, rows});

const seatingOf = (standing: readonly string[], arrival: readonly string[]): readonly string[] =>
  [...standing.filter(key => arrival.includes(key)), ...arrival.filter(key => not(standing.includes(key)))];

const movedTo = (list: readonly string[], item: string, to: number): readonly string[] =>
  list.includes(item) ? array.moveToIndex(to, item, list) : list;

const reordered = (before: readonly string[], after: readonly string[]): boolean => before.join() !== after.join();

const standingOf = (
  {rows, sort}: Arrangement,
  sortKeyOf: (row: string, column: string) => Maybe<SortKey>
): readonly string[] =>
  has(sort) ? sorting.ranked(rows, row => sortKeyOf(row, sort.column), sort.direction) : rows;

const unsorted = ({sort: _sort, ...arrangement}: Arrangement): Arrangement => arrangement;

const sortEnded = (arrangement: Arrangement, standing: readonly string[]): Arrangement =>
  ({...unsorted(arrangement), rows: seatingOf(standing, arrangement.rows)});

const arrangementActions: Record<ArrangementAction['type'], true> = {
  columnMoved: true,
  rowMoved: true,
  sorted: true,
  columnsGiven: true,
  rowsGiven: true,
  arrived: true
};

const isArrangementAction = (action: {readonly type: string}): action is ArrangementAction =>
  action.type in arrangementActions;

const answering = (arrangement: Arrangement, action: ArrangementAction): Arrangement => unions.caseOf(action, 'type', {
  columnMoved: ({column, to}): Arrangement => ({...arrangement, columns: movedTo(arrangement.columns, column, to)}),
  rowMoved: ({row, to, standing}): Arrangement =>
    ({...sortEnded(arrangement, standing), rows: movedTo(standing, row, to)}),
  sorted: ({column, direction}): Arrangement => direction
    .map((chosen): Arrangement => ({...arrangement, sort: {column, direction: chosen}}))
    .orElse(unsorted(arrangement)),
  columnsGiven: ({columns}): Arrangement => ({...arrangement, columns}),
  rowsGiven: ({rows}): Arrangement => ({...arrangement, rows}),
  arrived: ({keys}): Arrangement => ({...arrangement, rows: seatingOf(arrangement.rows, keys)})
});

const reducer = (arrangement: Arrangement, action: {readonly type: string}): Arrangement =>
  isArrangementAction(action) ? answering(arrangement, action) : arrangement;

export const arrangements = {
  columnMoved,
  rowMoved,
  sorted,
  columnsGiven,
  rowsGiven,
  arrived,
  of,
  movedTo,
  reordered,
  standingOf,
  unsorted,
  sortEnded,
  reducer
};
