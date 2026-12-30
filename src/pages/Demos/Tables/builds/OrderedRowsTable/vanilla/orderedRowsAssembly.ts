import rowGripCss from '@components/DragSortableTable/RowHeader/RowGrip/RowGrip.css?frame';
import menuCss from '@components/Menu/Menu.css?frame';
import {FeedSettings} from '@components/market';
import tableBuildCss from '../../TableBuild.css?frame';
import tickedCellCss from '../../TickedCell.css?frame';
import orderedRowsJs from './orderedRows.main.ts?frame';
import orderedRowsHtml from './ordered-rows-table.html?raw';
import {FrameStyleSheet, siteStyleSheets} from '../../../frame/siteStyleSheets';
import {frameScaffold} from '../../../frame';
import {movableTableStyleSheets} from '../../../movableTableStyleSheets';
import {orderedRowsFrame} from './orderedRowsFrame';

const sheets: readonly FrameStyleSheet[] = [
  ...siteStyleSheets,
  ...movableTableStyleSheets,
  {name: 'RowGrip.css', css: rowGripCss},
  {name: 'Menu.css', css: menuCss},
  {name: 'TableBuild.css', css: tableBuildCss},
  {name: 'TickedCell.css', css: tickedCellCss}
];

export const orderedRowsAssembly = {
  sheets,
  document: (environment: FeedSettings): string =>
    frameScaffold.document({
      title: orderedRowsFrame.title,
      sheets,
      html: orderedRowsHtml,
      script: {environment, module: orderedRowsJs}
    })
};
