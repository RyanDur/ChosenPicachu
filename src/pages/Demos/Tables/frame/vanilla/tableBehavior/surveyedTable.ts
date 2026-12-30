import {maybe, some} from '@ryandur/sand';
import {PixelSizes, Survey} from '@components/DragSortableTable/model';
import {ownSizes} from '@components/DragSortableTable/measurement';
import {namedSizes} from './namedSizes';
import {mountedTable} from './mountedTable';

const columnWidths = (table: HTMLTableElement, order: readonly string[]): PixelSizes =>
  namedSizes(order, mountedTable.columnHeaders(table), header => some(ownSizes.width(header)));

const rowHeights = (table: HTMLTableElement, standing: readonly string[]): PixelSizes =>
  namedSizes(standing, maybe(table.tBodies[0]).map(body => [...body.rows]).orElse([]), row =>
    some(ownSizes.height(row)));

const of = (table: HTMLTableElement, order: readonly string[], standing: readonly string[]): Survey => ({
  ...ownSizes.box(table), columnWidths: columnWidths(table, order), rowHeights: rowHeights(table, standing)
});

export const surveyedTable = {of, columnWidths, rowHeights};
