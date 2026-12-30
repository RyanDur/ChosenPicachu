import {emptyEnvironment} from '@transport';
import {arrangements} from '@components/DragSortableTable/model';
import {exchange, marketActions, marketReads, marketStore} from '@components/market';
import {dragSortable, framedColumns} from '../../../frame/vanilla';

const fed = (table: HTMLTableElement): void => {
  const market = marketStore(exchange({...emptyEnvironment, ...window.__environment}, window, () => undefined));
  const reconcile = dragSortable(table, {
    columns: () => marketReads.columnsAsMoved(market.state),
    rows: () => marketReads.rowsInLookbackOrder(market.state)
  });
  table.addEventListener('column-moved', ({detail: {column, to}}) => market.dispatch(arrangements.columnMoved({column, to})));
  market.subscribe(previous => reconcile(marketReads.columnsAsMoved(previous)));
  reconcile([]);
  market.dispatch(marketActions.feedRequested());
  framedColumns.sharedWithThePage(window, table, market);
};

export const arrangedColumnsBoot = {
  into: (document: Document): void =>
    [...document.querySelectorAll('table[data-drag-sortable]')]
      .filter(table => table instanceof HTMLTableElement)
      .forEach(fed)
};
