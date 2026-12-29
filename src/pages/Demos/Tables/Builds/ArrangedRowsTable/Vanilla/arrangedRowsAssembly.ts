import rowGripCss from '@components/DragSortableTable/RowHeader/RowGrip/RowGrip.css?frame';
import {Exchange} from '@pages/Demos/Market';
import stillCss from '../../still-table.css?frame';
import tickingCss from '../../../ticking.css?frame';
import arrangedRowsJs from './arrangedRows.main.ts?frame';
import arrangedRowsHtml from './arranged-rows-table.html?raw';
import {Sheet, siteSheets} from '../../../../Stage';
import {frameScaffold} from '../../../Frame';
import {movableTableSheets} from '../../../movableTableSheets';
import {arrangedRowsFrame} from './arrangedRowsFrame';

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
