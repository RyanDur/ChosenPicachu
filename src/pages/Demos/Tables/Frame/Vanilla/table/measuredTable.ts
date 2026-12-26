import {Maybe, maybe, not} from '@ryandur/sand';
import {Measures} from '@components/DragSortableTable/model';
import {ownSizes} from '@components/DragSortableTable/measuring';
import {mountedTable} from './table-state';

type ByColumn<Size> = Readonly<Record<string, Size>>;

const byColumn = <Size>(
  order: readonly string[], headers: readonly HTMLTableCellElement[], sized: (header: HTMLTableCellElement) => Size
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

const firstCellUnder = (table: HTMLTableElement, header: HTMLTableCellElement): Maybe<HTMLTableCellElement> =>
  maybe(table.tBodies[0]?.rows[0]?.cells[header.cellIndex]);

const rowGrip = (cell: HTMLTableCellElement): Maybe<Element> => maybe(cell.querySelector('[data-row-grip]'));

const of = (table: HTMLTableElement, order: readonly string[]): Measures => {
  const headers = mountedTable.columnHeaders(table);
  return {
    headers: byColumn(order, headers, ownSizes.header),
    controls: byColumn(order, headers, controls),
    rowHeaders: byColumn(order, headers, header =>
      firstCellUnder(table, header).map(ownSizes.paddingBefore).orElse(0)),
    rowGrips: byColumn(order, headers, header =>
      firstCellUnder(table, header).mBind(rowGrip).map(ownSizes.width).orElse(0))
  };
};

export const measuredTable = {of};
