import {FeedSettings} from '@components/market';
import stillCss from '../../still-table.css?frame';
import tickingCss from '../../../ticking.css?frame';
import liveHtml from './live-table.html?raw';
import liveJs from './live.main.ts?frame';
import {FrameStyleSheet, siteStyleSheets} from '../../../frame/siteStyleSheets';
import {frameScaffold} from '../../../frame';
import {liveTableFrame} from './liveTableFrame';

const sheets: readonly FrameStyleSheet[] = [
  ...siteStyleSheets, {name: 'still-table.css', css: stillCss}, {name: 'ticking.css', css: tickingCss}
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
