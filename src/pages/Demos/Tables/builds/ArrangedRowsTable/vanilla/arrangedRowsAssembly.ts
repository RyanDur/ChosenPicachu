import rowGripCss from '@components/DragSortableTable/RowHeader/RowGrip/RowGrip.css?frame';
import {FeedSettings} from '@components/market';
import stillCss from '../../still-table.css?frame';
import tickingCss from '../../../ticking.css?frame';
import arrangedRowsJs from './arrangedRows.main.ts?frame';
import arrangedRowsHtml from './arranged-rows-table.html?raw';
import {Sheet, siteSheets} from '../../../../cascade';
import {frameScaffold} from '../../../frame';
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
  document: (environment: FeedSettings): string =>
    frameScaffold.document({
      title: arrangedRowsFrame.title,
      sheets,
      html: arrangedRowsHtml,
      script: {environment, module: arrangedRowsJs}
    })
};
