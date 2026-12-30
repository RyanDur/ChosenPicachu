import {maybe} from '@ryandur/sand';
import {survey} from '@components/DragSortableTable/model';
import {MountedTable, mountedTable} from './mountedTable';
import {orders} from './orders';
import {focusKeeper} from './focusKeeper';
import {headerShares} from './headerShares';

const shown = (table: HTMLTableElement): string[] => mountedTable.columnHeaders(table).map(mountedTable.columnOfHeader);

const makeMovableHeadersGrabbable = (table: HTMLTableElement): void => {
  const all = mountedTable.columnHeaders(table);
  all.forEach((th, at) => {
    if (survey.anchored(at, all.length)) {
      th.classList.remove('grabbable');
      th.removeAttribute('tabindex');
    } else {
      th.classList.add('grabbable');
      th.tabIndex = 0;
    }
  });
};

const reconcileColumns = (table: HTMLTableElement, shown: readonly string[], order: readonly string[]): void => {
  [...table.rows].forEach(lane => {
    const placed = new Map(shown.map((name, at) => [name, lane.cells[at]]));
    order.forEach((name, position) =>
      maybe(placed.get(name)).map(cell => {
        if (lane.cells[position] !== cell) {
          lane.insertBefore(cell, lane.cells[position] ?? null);
        }
      }));
  });
};

const arrange = (context: Pick<MountedTable, 'table' | 'store' | 'order'>): void => {
  const {table, order} = context;
  const onPage = shown(table);
  if (orders.differ(onPage, order())) {
    focusKeeper.during(maybe(table.ownerDocument.activeElement), () => reconcileColumns(table, onPage, order()));
    makeMovableHeadersGrabbable(table);
    headerShares.dress(context);
  }
};

export const frameColumns = {
  shown,
  makeMovableHeadersGrabbable,
  arrange
};
