import tableCss from '@components/DragSortableTable/Table.css?frame';
import headerCss from '@components/DragSortableTable/Header.css?frame';
import sortableCss from '@components/DragSortableTable/sortable.css?frame';
import motionCss from '@components/DragSortableTable/motion.css?frame';
import rowGripCss from '@components/DragSortableTable/RowGrip.css?frame';
import menuCss from '@components/Menu/Menu.css?frame';
import {Exchange} from '@pages/Demos/Market';
import stillCss from '../../still-table.css?frame';
import widenedCss from '../widened-columns.css?frame';
import tickingCss from '../../../ticking.css?frame';
import widenedColumnsJs from './widened-columns.main.ts?frame';
import widenedColumnsHtml from './widened-columns-table.html?raw';
import {Sheet, siteSheets} from '../../../../Stage';
import {frameScaffold} from '../../../Frame';
import {widenedColumnsFrame} from './widened-columns-frame';

const sheets: readonly Sheet[] = [
  ...siteSheets,
  {name: 'Table.css', css: tableCss},
  {name: 'Header.css', css: headerCss},
  {name: 'sortable.css', css: sortableCss},
  {name: 'motion.css', css: motionCss},
  {name: 'RowGrip.css', css: rowGripCss},
  {name: 'Menu.css', css: menuCss},
  {name: 'still-table.css', css: stillCss},
  {name: 'widened-columns.css', css: widenedCss},
  {name: 'ticking.css', css: tickingCss}
];

export const widenedColumnsAssembly = {
  sheets,
  document: (environment: Exchange): string =>
    frameScaffold.document({
      title: widenedColumnsFrame.title,
      sheets,
      html: widenedColumnsHtml,
      script: {environment, module: widenedColumnsJs}
    })
};
