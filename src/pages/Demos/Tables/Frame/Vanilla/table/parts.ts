import {TableContext} from './context';
import {rowGrip} from './grip';
import {resizeHandle} from './handle';
import {sortMenus} from './menus';

const marked = <Tag extends 'button' | 'menu'>(table: HTMLTableElement, tag: Tag, mark: string): HTMLElementTagNameMap[Tag][] =>
  [...table.querySelectorAll(tag)].filter(part => part.hasAttribute(mark));

export const wireParts = (context: TableContext): void => {
  marked(context.table, 'button', 'data-row-grip').forEach(grip => rowGrip(context, grip));
  marked(context.table, 'button', 'data-resize-handle').forEach(handle => resizeHandle(context, handle));
  marked(context.table, 'menu', 'data-sort-menu').forEach(menu => sortMenus.wire(context, menu));
};
