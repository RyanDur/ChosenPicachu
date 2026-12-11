import {maybe} from '@ryandur/sand';
import {unconfigured} from '@transport';
import {arrangements} from '@components/DragSortableTable/model';
import {exchange, marketActions, marketReads, marketStore, Measures} from '@pages/Demos/Market';
import {dragSortable} from './Eager';
import {framedColumns} from './framedColumns';

const keyOfLookbackNamed = (rows: readonly Measures[]) => (name: string): string =>
  maybe(rows.find(({lookback}) => lookback.display === name)).map(({lookback}) => lookback.key).orElse(name);

const fed = (table: HTMLTableElement): void => {
  const page = marketStore(exchange({...unconfigured, ...window.__environment}, window, () => undefined));
  const reconcile = dragSortable(table, {
    columns: () => marketReads.columns(page.state),
    rows: () => marketReads.rows(page.state)
  });
  table.addEventListener('column-moved', ({detail: {column, to}}) => page.dispatch(arrangements.columnMoved(column, to)));
  table.addEventListener('row-moved', ({detail: {row, to, standing}}) => {
    const keyOf = keyOfLookbackNamed(marketReads.rows(page.state));
    page.dispatch(arrangements.rowMoved(keyOf(row), to, standing.map(keyOf)));
  });
  table.addEventListener('sorted', ({detail: {column, direction}}) => page.dispatch(arrangements.sorted(column, direction)));
  page.subscribe(previous => reconcile(marketReads.columns(previous)));
  reconcile([]);
  page.dispatch(marketActions.feedRequested());
  framedColumns.sharedWithThePage(window, table, page);
};

const feed = (document: Document): void =>
  [...document.querySelectorAll('table[data-drag-sortable]')]
    .filter(table => table instanceof HTMLTableElement)
    .forEach(fed);

export const boot = (document: Document): void => {
  feed(document);
};
