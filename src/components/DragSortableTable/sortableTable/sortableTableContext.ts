import {Dispatch, createContext} from 'react';
import {MeasureAction, measures, ReportedMeasures, TableAction, TableState, TableView, tableState} from '../model';

export type SortableTable = TableView & {
  readonly dispatch: Dispatch<TableAction>;
  readonly now: () => TableState;
  readonly measure: Dispatch<MeasureAction>;
  readonly measured: () => ReportedMeasures;
};

export const SortableTableContext = createContext<SortableTable>({
  state: tableState.resting, columns: [], rows: [], dispatch: () => undefined, now: () => tableState.resting,
  measure: () => undefined, measured: () => measures.none
});
