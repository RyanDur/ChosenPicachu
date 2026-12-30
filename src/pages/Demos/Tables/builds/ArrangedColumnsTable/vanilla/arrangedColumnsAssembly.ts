import {FeedSettings} from '@components/market';
import tableBuildCss from '../../TableBuild.css?frame';
import tickedCellCss from '../../TickedCell.css?frame';
import arrangedColumnsJs from './arrangedColumns.main.ts?frame';
import arrangedColumnsHtml from './arranged-columns-table.html?raw';
import {FrameStyleSheet, siteStyleSheets} from '../../../frame/siteStyleSheets';
import {frameScaffold} from '../../../frame';
import {movableTableStyleSheets} from '../../../movableTableStyleSheets';
import {arrangedColumnsFrame} from './arrangedColumnsFrame';

const sheets: readonly FrameStyleSheet[] = [
  ...siteStyleSheets,
  ...movableTableStyleSheets,
  {name: 'TableBuild.css', css: tableBuildCss},
  {name: 'TickedCell.css', css: tickedCellCss}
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
