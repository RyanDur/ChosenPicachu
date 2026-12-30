import {maybe, some} from '@ryandur/sand';
import {PixelSizes, Survey} from '@components/DragSortableTable/model';
import {ownSizes} from '@components/DragSortableTable/measurement';
import {byName} from './byName';
import {mountedTable} from './mountedTable';

const columnWidths = (table: HTMLTableElement, order: readonly string[]): PixelSizes =>
  byName(order, mountedTable.columnHeaders(table), header => some(ownSizes.width(header)));

const rowHeights = (table: HTMLTableElement, standing: readonly string[]): PixelSizes =>
  byName(standing, maybe(table.tBodies[0]).map(body => [...body.rows]).orElse([]), row => some(ownSizes.height(row)));

const of = (table: HTMLTableElement, order: readonly string[], standing: readonly string[]): Survey => ({
  ...ownSizes.box(table), columnWidths: columnWidths(table, order), rowHeights: rowHeights(table, standing)
});

export const surveyedTable = {of, columnWidths, rowHeights};
