import tableCss from '@components/DragSortableTable/Table.css?frame';
import headerCss from '@components/DragSortableTable/Header.css?frame';
import sortableCss from '@components/DragSortableTable/sortable.css?frame';
import motionCss from '@components/DragSortableTable/motion.css?frame';
import rowGripCss from '@components/DragSortableTable/RowGrip.css?frame';
import {Exchange} from '@pages/Demos/Market';
import stillCss from '../../still-table.css?frame';
import tickingCss from '../../../ticking.css?frame';
import arrangedRowsJs from './arranged-rows.main.ts?frame';
import arrangedRowsHtml from './arranged-rows-table.html?raw';
import {Sheet, siteSheets} from '../../../../Stage';
import {frameScaffold} from '../../../Frame';
import {arrangedRowsFrame} from './arranged-rows-frame';

const sheets: readonly Sheet[] = [
  ...siteSheets,
  {name: 'Table.css', css: tableCss},
  {name: 'Header.css', css: headerCss},
  {name: 'sortable.css', css: sortableCss},
  {name: 'motion.css', css: motionCss},
  {name: 'RowGrip.css', css: rowGripCss},
  {name: 'still-table.css', css: stillCss},
  {name: 'ticking.css', css: tickingCss}
];

export const arrangedRowsAssembly = {
  sheets,
  document: (environment: Exchange): string =>
    frameScaffold.document({
      title: arrangedRowsFrame.title,
      sheets,
      html: arrangedRowsHtml,
      script: {environment, module: arrangedRowsJs}
    })
};
