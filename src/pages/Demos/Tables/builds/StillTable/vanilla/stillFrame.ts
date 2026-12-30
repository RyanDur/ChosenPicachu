import {FeedSettings} from '@components/market';
import stillCss from '../../still-table.css?frame';
import sizingCss from '../../../still-table-sizing.css?frame';
import stillHtml from './still-table.html?raw';
import stillJs from './still.main.ts?frame';
import {FrameStyleSheet, siteStyleSheets} from '../../../frame/siteStyleSheets';
import {frameScaffold} from '../../../frame';
import {stillTableFrame} from './stillTableFrame';

const sheets: readonly FrameStyleSheet[] = [
  ...siteStyleSheets, {name: 'still-table.css', css: stillCss}, {name: 'still-table-sizing.css', css: sizingCss}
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
