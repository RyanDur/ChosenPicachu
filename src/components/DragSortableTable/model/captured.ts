import {PointerSizing} from './table-state';

const stillIn = (table: HTMLTableElement) => ({column, pointerId}: PointerSizing): boolean =>
  [...table.querySelectorAll('thead th[data-column]')]
    .filter(header => header.getAttribute('data-column') === column)
    .flatMap(header => [...header.querySelectorAll('[data-resize-handle]')])
    .some(handle => handle.hasPointerCapture(pointerId));

export const captured = {stillIn};
