import {maybe} from '@ryandur/sand';
import {PixelSizes} from '@components/DragSortableTable/model';
import {ownSizes} from '@components/DragSortableTable/measuring';
import {mountedTable} from './table-state';

const byName = (names: readonly string[], parts: readonly Element[], sized: (part: Element) => number): PixelSizes =>
  Object.fromEntries(names.map((name, at) => [name, maybe(parts[at]).map(sized).orElse(0)]));

const columnWidths = (table: HTMLTableElement, order: readonly string[]): PixelSizes =>
  byName(order, mountedTable.columnHeaders(table), ownSizes.width);

const rowHeights = (table: HTMLTableElement, standing: readonly string[]): PixelSizes =>
  byName(standing, maybe(table.tBodies[0]).map(body => [...body.rows]).orElse([]), ownSizes.height);

export const surveyedTable = {columnWidths, rowHeights};
