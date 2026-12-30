import tableCss from '@components/DragSortableTable/Table.css?frame';
import headerCss from '@components/DragSortableTable/Header.css?frame';
import sortableTableCss from '@components/DragSortableTable/SortableTable.css?frame';
import motionCss from '@components/DragSortableTable/Motion.css?frame';
import {FrameStyleSheet} from './frame/siteStyleSheets';

export const movableTableStyleSheets: readonly FrameStyleSheet[] = [
  {name: 'Table.css', css: tableCss},
  {name: 'Header.css', css: headerCss},
  {name: 'SortableTable.css', css: sortableTableCss},
  {name: 'Motion.css', css: motionCss}
];
