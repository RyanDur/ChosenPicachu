import {useEffect, useState, useSyncExternalStore} from 'react';
import {classes} from '@components';
import {TableContext} from './tableContexts';
import {Maybe, some} from '@ryandur/sand';
import {Labeled, Measures, measures, Seated, TableAction, TableColumn, tableActions, tableState, tableStore} from './model';
import './Table.css';
import './sortable.css';

const measuresNews = (sharesAsked: boolean, measured: Measures, order: readonly string[]): Maybe<TableAction> =>
  measures.floors(measured, order).mBind((floors): Maybe<TableAction> => sharesAsked
    ? measures.widths(measured, order).map(widths => tableActions.awoken({widths, floors}))
    : some(tableActions.floorsMeasured({floors})));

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
  useEffect(() => sizes.subscribe((_previous, measured) => {
    measuresNews(tableState.asksForShares(hand.state), measured(), columns.map(({name}) => name)).map(hand.dispatch);
  }), [sizes, hand, columns]);
  return {state, columns, rows, dispatch: hand.dispatch, now, measure: sizes.dispatch, measured: () => sizes.state, className: classes.of('fancy-table', 'sortable', 'apportioned', 'hide', 'animated')};
};
