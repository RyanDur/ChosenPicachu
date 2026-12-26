import {Maybe, maybe, not, some} from '@ryandur/sand';
import {Measures} from '@components/DragSortableTable/model';
import {ownSizes} from '@components/DragSortableTable/measuring';
import {mountedTable} from './table-state';

type ByColumn<Size> = Readonly<Record<string, Size>>;

const byColumn = <Size>(
  order: readonly string[], headers: readonly HTMLTableCellElement[],
  sized: (header: HTMLTableCellElement) => Maybe<Size>
): ByColumn<Size> =>
  order.reduce<ByColumn<Size>>((sizes, column, at) =>
    maybe(headers[at]).mBind(sized).map(size => ({...sizes, [column]: size})).orElse(sizes), {});

const widthOf = (controls: readonly Element[]): number =>
  controls.reduce((sum, control) => sum + ownSizes.width(control), 0);

const controls = (header: Element): Measures['controls'][string] => {
  const buttons = [...header.querySelectorAll(':scope > button')];
  return {
    sort: widthOf(buttons.filter(button => not(button.hasAttribute('data-resize-handle')))),
    resize: widthOf(buttons.filter(button => button.hasAttribute('data-resize-handle')))
  };
};

const firstCellUnder = (table: HTMLTableElement, header: HTMLTableCellElement): Maybe<HTMLTableCellElement> =>
  maybe(table.tBodies[0]?.rows[0]?.cells[header.cellIndex]);

type RowGrip = {readonly cell: HTMLTableCellElement; readonly grip: Element};

const rowGripUnder = (table: HTMLTableElement, header: HTMLTableCellElement): Maybe<RowGrip> =>
  firstCellUnder(table, header).mBind(cell => maybe(cell.querySelector('[data-row-grip]')).map(grip => ({cell, grip})));

const of = (table: HTMLTableElement, order: readonly string[]): Measures => {
  const headers = mountedTable.columnHeaders(table);
  return {
    headers: byColumn(order, headers, header => some(ownSizes.header(header))),
    controls: byColumn(order, headers, header => some(controls(header))),
    rowHeaders: byColumn(order, headers, header =>
      rowGripUnder(table, header).map(({cell}) => ownSizes.paddingBefore(cell))),
    rowGrips: byColumn(order, headers, header => rowGripUnder(table, header).map(({grip}) => ownSizes.width(grip)))
  };
};

export const measuredTable = {of};
