import {Exchange} from '@pages/Demos/Market';
import stillCss from '../../still-table.css?frame';
import tickingCss from '../../../ticking.css?frame';
import arrangedColumnsJs from './arranged-columns.main.ts?frame';
import arrangedColumnsHtml from './arranged-columns-table.html?raw';
import {Sheet, siteSheets} from '../../../../Stage';
import {frameScaffold} from '../../../Frame';
import {movableTableSheets} from '../../../movable-table-sheets';
import {arrangedColumnsFrame} from './arranged-columns-frame';

const sheets: readonly Sheet[] = [
  ...siteSheets,
  ...movableTableSheets,
  {name: 'still-table.css', css: stillCss},
  {name: 'ticking.css', css: tickingCss}
];

export const arrangedColumnsAssembly = {
  sheets,
  document: (environment: Exchange): string =>
    frameScaffold.document({
      title: arrangedColumnsFrame.title,
      sheets,
      html: arrangedColumnsHtml,
      script: {environment, module: arrangedColumnsJs}
    })
};
