import {useEffect, useState, useSyncExternalStore} from 'react';
import {DragSortable} from './dragSortableContext';
import {Labeled, measures, Seated, TableColumn, tableActions, tableState, tableStore} from '../model';

export const useArrangedTable = <C extends Labeled>(
  columns: readonly TableColumn<C>[],
  rows: readonly Seated[]
): DragSortable => {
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
