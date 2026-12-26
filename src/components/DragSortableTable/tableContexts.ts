import {Dispatch, RefObject, createContext} from 'react';
import {Maybe} from '@ryandur/sand';
import {Direction, MeasureAction, Measures, measures, Resized, TableAction, TableState, TableView, tableState} from './model';

export type TableContext = TableView & {
  readonly dispatch: Dispatch<TableAction>;
  readonly now: () => TableState;
  readonly table: RefObject<HTMLTableElement | null>;
  readonly measure: Dispatch<MeasureAction>;
  readonly measured: () => Measures;
};

export type ColumnMoved = {readonly column: string; readonly to: number};
export type ColumnLanded = {readonly column: string; readonly order: readonly string[]};
export type RowMoved = {readonly row: string; readonly to: number; readonly standing: readonly string[]};
export type RowLanded = {readonly row: string; readonly standing: readonly string[]};
export type RowCarriedHome = {readonly row: string; readonly standing: readonly string[]};
export type Sorted = {readonly column: string; readonly direction: Maybe<Direction>};

export type HeaderEvents = {
  readonly onColumnMoved?: (moved: ColumnMoved) => void;
  readonly onColumnLanded?: (landed: ColumnLanded) => void;
  readonly onSorted?: (sorted: Sorted) => void;
  readonly onColumnResized?: (resized: Resized) => void;
};

export type BodyEvents = {
  readonly onRowMoved?: (moved: RowMoved) => void;
  readonly onRowLanded?: (landed: RowLanded) => void;
  readonly onRowCarriedHome?: (carriedHome: RowCarriedHome) => void;
};

export const tableContexts = {
  State: createContext<TableContext>({
    state: tableState.resting, columns: [], rows: [], dispatch: () => undefined, now: () => tableState.resting,
    table: {current: null}, measure: () => undefined, measured: () => measures.unmeasured
  }),
  Header: createContext<HeaderEvents>({}),
  Body: createContext<BodyEvents>({})
};
