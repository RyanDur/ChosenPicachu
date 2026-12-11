import {maybe} from '@ryandur/sand';
import {unconfigured} from '@transport';
import {arrangements} from '@components/DragSortableTable/model';
import {exchange, marketActions, marketReads, marketStore, Measures} from '@pages/Demos/Market';
import {dragSortable} from './Eager';
import {framedColumns} from './framedColumns';
import {rowsTold} from '../../rows-told';
import {rowsToldMessage} from '../../rowsToldMessage';

const keyOfLookbackNamed = (rows: readonly Measures[]) => (name: string): string =>
  maybe(rows.find(({lookback}) => lookback.display === name)).map(({lookback}) => lookback.key).orElse(name);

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
  const tellTheRows = (): void =>
    window.parent.postMessage(rowsToldMessage.telling(rowsTold.of(market.state)), window.origin);
  market.subscribe(previous => {
    reconcile(marketReads.columns(previous));
    if (!rowsTold.alike(rowsTold.of(previous), rowsTold.of(market.state))) {
      tellTheRows();
    }
  });
  reconcile([]);
  market.dispatch(marketActions.feedRequested());
  framedColumns.sharedWithThePage(window, table, market);
  tellTheRows();
};

const feed = (document: Document): void =>
  [...document.querySelectorAll('table[data-drag-sortable]')]
    .filter(table => table instanceof HTMLTableElement)
    .forEach(fed);

export const boot = (document: Document): void => {
  feed(document);
};
