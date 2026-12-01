import stillCss from './still-table.css?frame';
import stillHtml from './still-table.html?raw';
import {Sheet, siteSheets} from '../../../Stage';
import {framed} from '../../Frame';

const sheets: readonly Sheet[] = [...siteSheets, {name: 'still-table.css', css: stillCss}];

export const stillFrame = {sheets, document: (): string => framed({sheets, html: stillHtml})};
