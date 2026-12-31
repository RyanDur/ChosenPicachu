import {emptyEnvironment} from '@transport';
import {arrangements} from '@components/DragSortableTable/model';
import {browserClock} from '@page/pageTime/browserClock';
import {exchange, marketActions, marketReads, marketStore} from '@components/market';
import {dragSortable} from '../dragSortable';
import {framedColumns} from '../framedColumns';
import {framedMenus} from '../framedMenus';
import {framedRowOrder} from '../framedRowOrder';
import {framedRows} from '../framedRows';
import {framedShares} from '../framedShares';
import {lookbackKey} from '../lookbackKey';
import {framedOrdering} from './framedOrdering';

const fed = (table: HTMLTableElement): void => {
  const market = marketStore(exchange({
    feed: {...emptyEnvironment, ...window.__environment},
    paints: window,
    now: browserClock.now,
    onTrouble: () => undefined
  }));
  const reconcile = dragSortable(table, {
    columns: () => marketReads.columns(market.state),
    rows: () => marketReads.rows(market.state)
  });
  table.addEventListener('column-moved', ({detail: {column, to}}) => market.dispatch(arrangements.columnMoved({column, to})));
  table.addEventListener('row-moved', ({detail: {row, to, standing}}) => {
    const keyOf = lookbackKey(marketReads.rows(market.state));
    market.dispatch(arrangements.rowMoved({row: keyOf(row), to, standing: standing.map(keyOf)}));
  });
  table.addEventListener('sorted', ({detail: {column, direction}}) => market.dispatch(arrangements.sorted({column, direction})));
  market.subscribe(previous => reconcile(marketReads.columns(previous)));
  reconcile([]);
  market.dispatch(marketActions.feedRequested());
  framedColumns.connectsToPage(window, table, market);
  framedRowOrder.connectsToPage(window, table, market);
  framedRows.connectsToPage(window, market);
  framedOrdering.connectsToPage(window, table, market);
  framedShares.connectsToPage(window, table);
  framedMenus.connectsToPage(window, table);
};

export const orderingBoot = {
  into: (document: Document): void =>
    [...document.querySelectorAll('table[data-drag-sortable]')]
      .filter(table => table instanceof HTMLTableElement)
      .forEach(fed)
};
