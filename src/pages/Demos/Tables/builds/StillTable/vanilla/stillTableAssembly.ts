import {FeedSettings} from '@components/market';
import tableBuildCss from '../../TableBuild.css?frame';
import sizingCss from '../../../StillTableSizing.css?frame';
import stillHtml from './still-table.html?raw';
import stillJs from './still.main.ts?frame';
import {FrameStyleSheet, siteStyleSheets} from '../../../frame/siteStyleSheets';
import {frameScaffold} from '../../../frame';
import {stillTableFrame} from './stillTableFrame';

const sheets: readonly FrameStyleSheet[] = [
  ...siteStyleSheets, {name: 'TableBuild.css', css: tableBuildCss}, {name: 'StillTableSizing.css', css: sizingCss}
];

export const stillTableAssembly = {
  sheets,
  document: (environment: FeedSettings): string =>
    frameScaffold.document({
      title: stillTableFrame.title,
      sheets,
      html: stillHtml,
      script: {environment, module: stillJs}
    })
};
