import {maybe} from '@ryandur/sand';
import {PointerSizing} from '@components/DragSortableTable/model';
import {mountedTable} from './table-state';

export const stillCapturedIn = (table: HTMLTableElement) => ({column, pointerId}: PointerSizing): boolean =>
  mountedTable.columnHeaderOf(table, column)
    .mBind(header => maybe(header.querySelector('[data-resize-handle]')))
    .map(handle => handle.hasPointerCapture(pointerId))
    .orElse(false);
