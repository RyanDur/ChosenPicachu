import {Exchange} from '../../../Market';
import stillCss from './still-table.css?frame';
import stillHtml from './still-table.html?raw';
import stillJs from './still.main.ts?frame';
import {Sheet, siteSheets} from '../../../Stage';
import {framed} from '../../Frame';

const sheets: readonly Sheet[] = [...siteSheets, {name: 'still-table.css', css: stillCss}];

export const stillFrame = {
  sheets,
  document: (environment: Exchange): string => framed({sheets, html: stillHtml, script: {environment, module: stillJs}})
};
