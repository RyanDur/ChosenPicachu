import rowGripCss from '@components/DragSortableTable/RowGrip.css?frame';
import {Exchange} from '@pages/Demos/Market';
import stillCss from '../../still-table.css?frame';
import tickingCss from '../../../ticking.css?frame';
import arrangedRowsJs from './arranged-rows.main.ts?frame';
import arrangedRowsHtml from './arranged-rows-table.html?raw';
import {Sheet, siteSheets} from '../../../../Stage';
import {frameScaffold} from '../../../Frame';
import {movableTableSheets} from '../../../movable-table-sheets';
import {arrangedRowsFrame} from './arranged-rows-frame';

const sheets: readonly Sheet[] = [
  ...siteSheets,
  ...movableTableSheets,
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
