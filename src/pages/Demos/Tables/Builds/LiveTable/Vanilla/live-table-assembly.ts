import {Exchange} from '../../../../Market';
import exhibitCss from '../../../../Exhibit/Exhibit.css?frame';
import stillCss from '../../still-table.css?frame';
import tickingCss from '../../../ticking.css?frame';
import tradePathCss from '../../../Recipe/TradePath.css?frame';
import liveHtml from './live-table.html?raw';
import liveJs from './live.main.ts?frame';
import {Sheet, siteSheets} from '../../../../Stage';
import {frameScaffold} from '../../../Frame';
import {liveTableFrame} from './live-table-frame';

const sheets: readonly Sheet[] = [
  ...siteSheets, {name: 'Exhibit.css', css: exhibitCss}, {name: 'still-table.css', css: stillCss},
  {name: 'ticking.css', css: tickingCss}, {name: 'TradePath.css', css: tradePathCss}
];

export const liveTableAssembly = {
  document: (environment: Exchange): string =>
    frameScaffold.document({
      title: liveTableFrame.title,
      sheets,
      html: liveHtml,
      script: {environment, module: liveJs}
    })
};
