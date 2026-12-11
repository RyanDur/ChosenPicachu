import {useState, useSyncExternalStore} from 'react';
import {classes} from '@components';
import {TableContext} from './tableContexts';
import {Labeled, Seated, TableColumn, tableStore} from './model';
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
  const now = () => hand.state;
  const state = useSyncExternalStore(hand.subscribe, now, now);
  return {state, columns, rows, dispatch: hand.dispatch, now, className: classes.of('fancy-table', 'sortable', 'apportioned', 'hide', 'animated')};
};
