import {FeedSettings} from '@components/market';
import stillCss from '../../StillTable.css?frame';
import sizingCss from '../StillTableSizing.css?frame';
import stillHtml from './still-table.html?raw';
import stillJs from './still.main.ts?frame';
import {FrameStyleSheet, siteStyleSheets} from '../../../frame/siteStyleSheets';
import {frameScaffold} from '../../../frame';
import {stillTableFrame} from './stillTableFrame';

const sheets: readonly FrameStyleSheet[] = [
  ...siteStyleSheets, {name: 'StillTable.css', css: stillCss}, {name: 'StillTableSizing.css', css: sizingCss}
];

export const stillFrame = {
  sheets,
  document: (environment: FeedSettings): string =>
    frameScaffold.document({
      title: stillTableFrame.title,
      sheets,
      html: stillHtml,
      script: {environment, module: stillJs}
    })
};
