import {FeedSettings} from '@components/market';
import stillCss from '../../still-table.css?frame';
import tickingCss from '../../../ticking.css?frame';
import arrangedColumnsJs from './arrangedColumns.main.ts?frame';
import arrangedColumnsHtml from './arranged-columns-table.html?raw';
import {Sheet, siteSheets} from '../../../../cascade';
import {frameScaffold} from '../../../frame';
import {movableTableSheets} from '../../../movableTableSheets';
import {arrangedColumnsFrame} from './arrangedColumnsFrame';

const sheets: readonly Sheet[] = [
  ...siteSheets,
  ...movableTableSheets,
  {name: 'still-table.css', css: stillCss},
  {name: 'ticking.css', css: tickingCss}
];

export const arrangedColumnsAssembly = {
  sheets,
  document: (environment: FeedSettings): string =>
    frameScaffold.document({
      title: arrangedColumnsFrame.title,
      sheets,
      html: arrangedColumnsHtml,
      script: {environment, module: arrangedColumnsJs}
    })
};
