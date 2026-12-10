import tableCss from '@components/DragSortableTable/Table.css?frame';
import headerCss from '@components/DragSortableTable/Header.css?frame';
import sortableCss from '@components/DragSortableTable/sortable.css?frame';
import motionCss from '@components/DragSortableTable/motion.css?frame';
import {Exchange} from '@pages/Demos/Market';
import arrangedColumnsCss from '../../../ArrangedColumnsTableInItsWorld.css?frame';
import arrangedColumnsJs from './arranged-columns.main.ts?frame';
import arrangedColumnsHtml from './arranged-columns-table.html?raw';
import {Sheet, siteSheets} from '../../../../Stage';
import {frameScaffold} from '../../../Frame';
import {arrangedColumnsFrame} from './arranged-columns-frame';

const sheets: readonly Sheet[] = [
  ...siteSheets,
  {name: 'Table.css', css: tableCss},
  {name: 'Header.css', css: headerCss},
  {name: 'sortable.css', css: sortableCss},
  {name: 'motion.css', css: motionCss},
  {name: 'ArrangedColumnsTableInItsWorld.css', css: arrangedColumnsCss}
];

export const arrangedColumnsAssembly = {
  document: (environment: Exchange): string =>
    frameScaffold.document({
      title: arrangedColumnsFrame.title,
      sheets,
      html: arrangedColumnsHtml,
      script: {environment, module: arrangedColumnsJs}
    })
};
