import {emptyEnvironment} from '@transport';
import {arrangements} from '@components/DragSortableTable/model';
import {browserClock} from '@page/pageTime/browserClock';
import {exchange, marketActions, marketReads, marketStore} from '@components/market';
import {dragSortable, framedColumns, framedRowOrder, framedRows, lookbackKey} from '../../../frame/vanilla';

const fed = (table: HTMLTableElement): void => {
  const market = marketStore(exchange({
    feed: {...emptyEnvironment, ...window.__environment},
    paints: window,
    now: browserClock.now,
    onTrouble: () => undefined
  }));
  const reconcile = dragSortable(table, {
    columns: () => marketReads.columnsAsMoved(market.state),
    rows: () => marketReads.rowsAsMoved(market.state)
  });
  table.addEventListener('column-moved', ({detail: {column, to}}) => market.dispatch(arrangements.columnMoved({column, to})));
  table.addEventListener('row-moved', ({detail: {row, to, standing}}) => {
    const keyOf = lookbackKey(marketReads.rowsAsMoved(market.state));
    market.dispatch(arrangements.rowMoved({row: keyOf(row), to, standing: standing.map(keyOf)}));
  });
  market.subscribe(previous => reconcile(marketReads.columnsAsMoved(previous)));
  reconcile([]);
  market.dispatch(marketActions.feedRequested());
  framedColumns.connectsToPage(window, table, market);
  framedRowOrder.connectsToPage(window, table, market);
  framedRows.connectsToPage(window, market);
};

export const arrangedRowsBoot = {
  into: (document: Document): void =>
    [...document.querySelectorAll('table[data-drag-sortable]')]
      .filter(table => table instanceof HTMLTableElement)
      .forEach(fed)
};
