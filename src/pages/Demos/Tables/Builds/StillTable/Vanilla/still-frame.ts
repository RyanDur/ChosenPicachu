import {Exchange} from '../../../../Market';
import exhibitCss from '../../../../Exhibit/Exhibit.css?frame';
import stillCss from '../../still-table.css?frame';
import partCss from '../../../StillTablePart.css?frame';
import stillHtml from './still-table.html?raw';
import stillJs from './still.main.ts?frame';
import {Sheet, siteSheets} from '../../../../Stage';
import {frameScaffold} from '../../../Frame';
import {stillTableFrame} from './still-table-frame';

const sheets: readonly Sheet[] = [
  ...siteSheets, {name: 'Exhibit.css', css: exhibitCss}, {name: 'still-table.css', css: stillCss},
  {name: 'StillTablePart.css', css: partCss}
];

export const stillFrame = {
  sheets,
  document: (environment: Exchange): string =>
    frameScaffold.document({
      title: stillTableFrame.title,
      sheets,
      html: stillHtml,
      script: {environment, module: stillJs}
    })
};
