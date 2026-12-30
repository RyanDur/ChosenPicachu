import {Maybe, maybe, not, some} from '@ryandur/sand';
import {PartSizes} from '@components/DragSortableTable/model';
import {ownSizes} from '@components/DragSortableTable/measurement';
import {namedSizes} from './namedSizes';
import {mountedTable} from './mountedTable';

const widthOf = (controls: readonly Element[]): number =>
  controls.reduce((sum, control) => sum + ownSizes.width(control), 0);

const controls = (header: Element): PartSizes['controls'][string] => {
  const buttons = [...header.querySelectorAll(':scope > button')];
  return {
    sort: widthOf(buttons.filter(button => not(button.hasAttribute('data-resize-handle')))),
    resize: widthOf(buttons.filter(button => button.hasAttribute('data-resize-handle')))
  };
};

const firstCellUnder = (table: HTMLTableElement, header: HTMLTableCellElement): Maybe<HTMLTableCellElement> =>
  maybe(table.tBodies[0]?.rows[0]?.cells[header.cellIndex]);

type GrippedCell = {readonly cell: HTMLTableCellElement; readonly grip: Element};

const grippedCellUnder = (table: HTMLTableElement, header: HTMLTableCellElement): Maybe<GrippedCell> =>
  firstCellUnder(table, header).mBind(cell => maybe(cell.querySelector('[data-row-grip]')).map(grip => ({cell, grip})));

const of = (table: HTMLTableElement, order: readonly string[]): PartSizes => {
  const headers = mountedTable.columnHeaders(table);
  return {
    headers: namedSizes(order, headers, header => some(ownSizes.header(header))),
    controls: namedSizes(order, headers, header => some(controls(header))),
    rowHeaders: namedSizes(order, headers, header =>
      grippedCellUnder(table, header).map(({cell}) => ownSizes.paddingBefore(cell))),
    rowGrips: namedSizes(order, headers, header =>
      grippedCellUnder(table, header).map(({grip}) => ownSizes.width(grip)))
  };
};

export const measuredTable = {of};
