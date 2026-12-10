import {unconfigured} from '@transport';
import {arrangements} from '@components/DragSortableTable/model';
import {exchange, marketActions, marketReads, marketStore} from '@pages/Demos/Market';
import {dragSortable} from '../../../Frame/Vanilla';

const fed = (table: HTMLTableElement): void => {
  const page = marketStore(exchange({...unconfigured, ...window.__environment}, window, () => undefined));
  const reconcile = dragSortable(table, {
    columns: () => marketReads.columns(page.state),
    rows: () => marketReads.rows(page.state)
  });
  table.addEventListener('column-moved', ({detail: {column, to}}) => page.dispatch(arrangements.columnMoved(column, to)));
  page.subscribe(previous => reconcile(marketReads.columns(previous)));
  reconcile([]);
  page.dispatch(marketActions.feedRequested());
};

export const arrangedColumnsBoot = {
  into: (document: Document): void =>
    [...document.querySelectorAll('table[data-drag-sortable]')]
      .filter(table => table instanceof HTMLTableElement)
      .forEach(fed)
};
