import {FeedSettings} from '@components/market';
import tableBuildCss from '../../TableBuild.css?frame';
import tickedCellCss from '../../TickedCell.css?frame';
import liveHtml from './live-table.html?raw';
import liveJs from './live.main.ts?frame';
import {FrameStyleSheet, siteStyleSheets} from '../../../frame/siteStyleSheets';
import {frameScaffold} from '../../../frame';
import {liveTableFrame} from './liveTableFrame';

const sheets: readonly FrameStyleSheet[] = [
  ...siteStyleSheets, {name: 'TableBuild.css', css: tableBuildCss}, {name: 'TickedCell.css', css: tickedCellCss}
];

export const liveTableAssembly = {
  sheets,
  document: (environment: FeedSettings): string =>
    frameScaffold.document({
      title: liveTableFrame.title,
      sheets,
      html: liveHtml,
      script: {environment, module: liveJs}
    })
};
