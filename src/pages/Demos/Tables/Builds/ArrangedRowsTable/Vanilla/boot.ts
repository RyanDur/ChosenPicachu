import {unconfigured} from '@transport';
import {arrangements} from '@components/DragSortableTable/model';
import {exchange, marketActions, marketReads, marketStore} from '@pages/Demos/Market';
import {dragSortable, framedColumns, framedRowOrder, framedRows, keyOfLookbackNamed} from '../../../Frame/Vanilla';

const fed = (table: HTMLTableElement): void => {
  const market = marketStore(exchange({...unconfigured, ...window.__environment}, window, () => undefined));
  const reconcile = dragSortable(table, {
    columns: () => marketReads.columnsAsMoved(market.state),
    rows: () => marketReads.rowsAsMoved(market.state)
  });
  table.addEventListener('column-moved', ({detail: {column, to}}) => market.dispatch(arrangements.columnMoved({column, to})));
  table.addEventListener('row-moved', ({detail: {row, to, standing}}) => {
    const keyOf = keyOfLookbackNamed(marketReads.rowsAsMoved(market.state));
    market.dispatch(arrangements.rowMoved({row: keyOf(row), to, standing: standing.map(keyOf)}));
  });
  market.subscribe(previous => reconcile(marketReads.columnsAsMoved(previous)));
  reconcile([]);
  market.dispatch(marketActions.feedRequested());
  framedColumns.sharedWithThePage(window, table, market);
  framedRowOrder.sharedWithThePage(window, table, market);
  framedRows.sharedWithThePage(window, market);
};

export const arrangedRowsBoot = {
  into: (document: Document): void =>
    [...document.querySelectorAll('table[data-drag-sortable]')]
      .filter(table => table instanceof HTMLTableElement)
      .forEach(fed)
};
