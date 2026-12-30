import rowGripCss from '@components/DragSortableTable/RowHeader/RowGrip/RowGrip.css?frame';
import {FeedSettings} from '@components/market';
import tableBuildCss from '../../TableBuild.css?frame';
import tickedCellCss from '../../TickedCell.css?frame';
import arrangedRowsJs from './arrangedRows.main.ts?frame';
import arrangedRowsHtml from './arranged-rows-table.html?raw';
import {FrameStyleSheet, siteStyleSheets} from '../../../frame/siteStyleSheets';
import {frameScaffold} from '../../../frame';
import {movableTableStyleSheets} from '../../../movableTableStyleSheets';
import {arrangedRowsFrame} from './arrangedRowsFrame';

const sheets: readonly FrameStyleSheet[] = [
  ...siteStyleSheets,
  ...movableTableStyleSheets,
  {name: 'RowGrip.css', css: rowGripCss},
  {name: 'TableBuild.css', css: tableBuildCss},
  {name: 'TickedCell.css', css: tickedCellCss}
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
