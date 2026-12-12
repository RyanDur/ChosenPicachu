import {maybe} from '@ryandur/sand';
import {PointerSizing} from '@components/DragSortableTable/model';
import {mountedTable} from './table-state';

const stillIn = (table: HTMLTableElement) => ({column, pointerId}: PointerSizing): boolean =>
  mountedTable.columnHeaderOf(table, column)
    .mBind(header => maybe(header.querySelector('[data-resize-handle]')))
    .map(handle => handle.hasPointerCapture(pointerId))
    .orElse(false);

export const captured = {stillIn};
