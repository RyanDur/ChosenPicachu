import {MountedTable} from './mountedTable';
import {resizeHandle} from './resizeHandle';
import {sortMenus} from './sortMenus';

const flagged = <Tag extends 'button' | 'menu'>(table: HTMLTableElement, tag: Tag, flag: string): HTMLElementTagNameMap[Tag][] =>
  [...table.querySelectorAll(tag)].filter(part => part.hasAttribute(flag));

export const wireParts = (context: MountedTable): void => {
  flagged(context.table, 'button', 'data-resize-handle').forEach(handle => resizeHandle(context, handle));
  flagged(context.table, 'menu', 'data-sort-menu').forEach(menu => sortMenus.wire(context, menu));
};
