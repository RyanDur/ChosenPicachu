import {maybe, not} from '@ryandur/sand';
import {Measures} from '@components/DragSortableTable/model';
import {ownSizes} from '@components/DragSortableTable/measuring';
import {mountedTable} from './table-state';

type ByColumn<Size> = Readonly<Record<string, Size>>;

const byColumn = <Size>(
  order: readonly string[], headers: readonly Element[], sized: (header: Element) => Size
): ByColumn<Size> =>
  order.reduce<ByColumn<Size>>((sizes, column, at) =>
    maybe(headers[at]).map(header => ({...sizes, [column]: sized(header)})).orElse(sizes), {});

const widthOf = (controls: readonly Element[]): number =>
  controls.reduce((sum, control) => sum + ownSizes.width(control), 0);

const controls = (header: Element): Measures['controls'][string] => {
  const buttons = [...header.querySelectorAll(':scope > button')];
  return {
    sort: widthOf(buttons.filter(button => not(button.hasAttribute('data-resize-handle')))),
    resize: widthOf(buttons.filter(button => button.hasAttribute('data-resize-handle')))
  };
};

const nameWidth = (header: Element): number =>
  Math.max(0, ...[...header.querySelectorAll(':scope > :not(button, menu)')].map(ownSizes.nameWidth));

const of = (table: HTMLTableElement, order: readonly string[]): Measures => {
  const headers = mountedTable.columnHeaders(table);
  return {
    headers: byColumn(order, headers, ownSizes.header),
    controls: byColumn(order, headers, controls),
    names: byColumn(order, headers, nameWidth)
  };
};

export const measuredTable = {of};
