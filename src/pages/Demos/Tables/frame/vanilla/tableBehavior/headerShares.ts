import {maybe, Maybe, nothing} from '@ryandur/sand';
import {shares, heldWidths, columnResizes} from '@components/DragSortableTable/model';
import {MountedTable, mountedTable} from './mountedTable';

const labelHandle = (header: HTMLElement, column: string, named: Maybe<number>): void => {
  maybe(header.querySelector('[data-resize-handle]')).map(handle =>
    handle.setAttribute('aria-label', shares.resizeLabel(column, named)));
};

const dressColumn = (table: HTMLTableElement, column: string, share: number, named: Maybe<number>): void => {
  mountedTable.columnHeaderOf(table, column).map(header => {
    header.classList.add('shared');
    header.style.setProperty('--share', `${share}%`);
    labelHandle(header, column, named);
  });
};

const undressColumn = (table: HTMLTableElement, column: string): void => {
  mountedTable.columnHeaderOf(table, column).map(header => {
    header.classList.remove('shared');
    header.style.removeProperty('--share');
    labelHandle(header, column, nothing());
  });
};

const dress = ({table, store, order}: Pick<MountedTable, 'table' | 'store' | 'order'>): void => {
  heldWidths.of(store.state).either(widths => {
    table.classList.add('apportioned');
    order().forEach(column =>
      dressColumn(table, column, widths[column], columnResizes.namedShare(store.state, column)));
  }, () => order().forEach(column => undressColumn(table, column)));
};

export const headerShares = {dress};
