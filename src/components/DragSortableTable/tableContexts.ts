import {Dispatch, createContext} from 'react';
import {Maybe} from '@ryandur/sand';
import {Direction, TableAction, TableState, TableView, tableState} from './model';

export type TableContext = TableView & {
  readonly dispatch: Dispatch<TableAction>;
  readonly held: () => TableState;
};

export type ColumnMoved = {readonly column: string; readonly to: number};
export type ColumnLanded = {readonly column: string; readonly order: readonly string[]};
export type RowMoved = {readonly row: string; readonly to: number; readonly standing: readonly string[]};
export type Sorted = {readonly column: string; readonly direction: Maybe<Direction>};

export type HeaderEvents = {
  readonly onColumnMoved?: (moved: ColumnMoved) => void;
  readonly onColumnLanded?: (landed: ColumnLanded) => void;
  readonly onSorted?: (sorted: Sorted) => void;
};

export type BodyEvents = {
  readonly onRowMoved?: (moved: RowMoved) => void;
};

export const tableContexts = {
  State: createContext<TableContext>({
    state: tableState.resting, columns: [], rows: [], dispatch: () => undefined, held: () => tableState.resting
  }),
  Header: createContext<HeaderEvents>({}),
  Body: createContext<BodyEvents>({})
};
