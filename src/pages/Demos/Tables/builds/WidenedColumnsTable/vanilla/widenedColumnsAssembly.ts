import rowGripCss from '@components/DragSortableTable/RowHeader/RowGrip/RowGrip.css?frame';
import menuCss from '@components/Menu/Menu.css?frame';
import {FeedSettings} from '@components/market';
import stillCss from '../../still-table.css?frame';
import widenedCss from '../widened-columns.css?frame';
import tickingCss from '../../../ticking.css?frame';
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
  {name: 'still-table.css', css: stillCss},
  {name: 'widened-columns.css', css: widenedCss},
  {name: 'ticking.css', css: tickingCss}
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
