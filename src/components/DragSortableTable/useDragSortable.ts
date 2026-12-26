import {useEffect, useState, useSyncExternalStore} from 'react';
import {classes} from '@components';
import {TableContext} from './tableContexts';
import {Labeled, measures, Seated, TableColumn, tableActions, tableState, tableStore} from './model';
import './Table.css';
import './sortable.css';

export type Sortable = TableContext & {
  readonly className: string;
};

export const useDragSortable = <C extends Labeled>(
  columns: readonly TableColumn<C>[],
  rows: readonly Seated[]
): Sortable => {
  const [hand] = useState(() => tableStore());
  const [sizes] = useState(() => measures.store());
  const now = () => hand.state;
  const state = useSyncExternalStore(hand.subscribe, now, now);
  useEffect(() => {
    if (tableState.givenUnderHand(state, columns.map(({name}) => name))) {
      hand.dispatch(tableActions.released());
    }
  }, [hand, state, columns]);
  useEffect(() => {
    const takeTheSizesIn = () => {
      measures.floors(sizes.state, columns.map(({name}) => name))
        .map(floors => hand.dispatch(tableActions.floorsMeasured({floors})));
    };
    takeTheSizesIn();
    return sizes.subscribe(takeTheSizesIn);
  }, [sizes, hand, columns]);
  return {state, columns, rows, dispatch: hand.dispatch, now, measure: sizes.dispatch, measured: () => sizes.state, className: classes.of('fancy-table', 'sortable', 'apportioned', 'hide', 'animated')};
};
