import rowGripCss from '@components/DragSortableTable/RowHeader/RowGrip/RowGrip.css?frame';
import menuCss from '@components/Menu/Menu.css?frame';
import {FeedSettings} from '@components/market';
import tableBuildCss from '../../TableBuild.css?frame';
import widenedCss from '../WidenedColumnsTable.css?frame';
import tickedCellCss from '../../TickedCell.css?frame';
import widenedColumnsJs from './widenedColumns.main.ts?frame';
import widenedColumnsHtml from './widened-columns-table.html?raw';
import {FrameStyleSheet, siteStyleSheets} from '../../../frame/siteStyleSheets';
import {frameScaffold} from '../../../frame';
import {movableTableStyleSheets} from '../../../movableTableStyleSheets';
import {widenedColumnsFrame} from './widenedColumnsFrame';

const sheets: readonly FrameStyleSheet[] = [
  ...siteStyleSheets,
  ...movableTableStyleSheets,
  {name: 'RowGrip.css', css: rowGripCss},
  {name: 'Menu.css', css: menuCss},
  {name: 'TableBuild.css', css: tableBuildCss},
  {name: 'WidenedColumnsTable.css', css: widenedCss},
  {name: 'TickedCell.css', css: tickedCellCss}
];

export const widenedColumnsAssembly = {
  sheets,
  document: (environment: FeedSettings): string =>
    frameScaffold.document({
      title: widenedColumnsFrame.title,
      sheets,
      html: widenedColumnsHtml,
      script: {environment, module: widenedColumnsJs}
    })
};
