import {unconfigured} from '@transport';
import {arrangements} from '@components/DragSortableTable/model';
import {exchange, marketActions, marketReads, marketStore} from '@pages/Demos/Market';
import {dragSortable, framedColumns, framedRowOrder, framedRows, keyOfLookbackNamed} from '../../../Frame/Vanilla';
import {framedOrdering} from '../../../Frame/Vanilla/ordering';

const fed = (table: HTMLTableElement): void => {
  const market = marketStore(exchange({...unconfigured, ...window.__environment}, window, () => undefined));
  const reconcile = dragSortable(table, {
    columns: () => marketReads.columns(market.state),
    rows: () => marketReads.rows(market.state)
  });
  table.addEventListener('column-moved', ({detail: {column, to}}) => market.dispatch(arrangements.columnMoved(column, to)));
  table.addEventListener('row-moved', ({detail: {row, to, standing}}) => {
    const keyOf = keyOfLookbackNamed(marketReads.rows(market.state));
    market.dispatch(arrangements.rowMoved(keyOf(row), to, standing.map(keyOf)));
  });
  table.addEventListener('sorted', ({detail: {column, direction}}) => market.dispatch(arrangements.sorted(column, direction)));
  market.subscribe(previous => reconcile(marketReads.columns(previous)));
  reconcile([]);
  market.dispatch(marketActions.feedRequested());
  framedColumns.sharedWithThePage(window, table, market);
  framedRowOrder.sharedWithThePage(window, table, market);
  framedRows.sharedWithThePage(window, market);
  framedOrdering.sharedWithThePage(window, table, market);
};

export const widenedColumnsBoot = {
  into: (document: Document): void =>
    [...document.querySelectorAll('table[data-drag-sortable]')]
      .filter(table => table instanceof HTMLTableElement)
      .forEach(fed)
};
