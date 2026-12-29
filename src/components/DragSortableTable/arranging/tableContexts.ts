import {Dispatch, createContext} from 'react';
import {Maybe} from '@ryandur/sand';
import {Direction, MeasureAction, measures, ReportedMeasures, Resized, TableAction, TableState, TableView, tableState} from '../model';

export type TableContext = TableView & {
  readonly dispatch: Dispatch<TableAction>;
  readonly now: () => TableState;
  readonly measure: Dispatch<MeasureAction>;
  readonly measured: () => ReportedMeasures;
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
    measure: () => undefined, measured: () => measures.none
  }),
  Header: createContext<HeaderEvents>({}),
  Body: createContext<BodyEvents>({})
};
