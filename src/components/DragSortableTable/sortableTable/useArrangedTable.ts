import {useEffect, useState, useSyncExternalStore} from 'react';
import {SortableTable} from './sortableTableContext';
import {ColumnLabel, measures, TableRow, TableColumn, tableActions, tableState, tableStore} from '../model';

export const useArrangedTable = <C extends ColumnLabel>(
  columns: readonly TableColumn<C>[],
  rows: readonly TableRow[]
): SortableTable => {
  const [hand] = useState(() => tableStore());
  const [sizes] = useState(() => measures.store());
  const now = () => hand.state;
  const state = useSyncExternalStore(hand.subscribe, now, now);
  useEffect(() => {
    if (tableState.givenUnderHand(state, columns.map(({name}) => name))) {
      hand.dispatch(tableActions.released());
    }
  }, [hand, state, columns]);
  return {state, columns, rows, dispatch: hand.dispatch, now, measure: sizes.dispatch, measured: () => sizes.state};
};
