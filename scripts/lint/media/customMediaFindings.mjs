import {not} from '@ryandur/sand';
import {customMedia} from './customMedia.mjs';
import {namedBreakpointsMessages} from './namedBreakpointsMessages.mjs';
import {sheetQueries} from './sheetQueries.mjs';

/** @typedef {import('./sheetReadings.mjs').ReadSheet} ReadSheet */
/** @typedef {import('./sheetReadings.mjs').Finding} Finding */

/**
 * @param {ReadSheet} sheet
 * @returns {Finding[]}
 */
const definedElsewhere = ({queries, namesBreakpoints}) => namesBreakpoints ? [] : queries
  .filter(({name}) => /^custom-media$/i.test(name))
  .map(query => ({node: query, message: namedBreakpointsMessages.definedElsewhere(query.params.trim().split(/\s/)[0])}));

/**
 * @param {string} list
 * @param {ReadSheet['customMedia']} defined
 * @returns {string[]}
 */
const misreadIn = (list, defined) => [
  ...customMedia.namesReadIn(list).filter(read => not(defined.some(({name}) => name === read)))
    .map(name => namedBreakpointsMessages.undefinedCustomMedia(name)),
  ...customMedia.namesWrittenOut(list, defined).map(name => namedBreakpointsMessages.writtenOut(name))
];

/**
 * @param {ReadSheet} sheet
 * @returns {Finding[]} each custom media defined outside spacing.css, read undefined or written out
 */
const within = sheet => [
  ...definedElsewhere(sheet),
  ...sheet.queries.filter(({name}) => /^(media|import)$/i.test(name)).flatMap(query =>
    misreadIn(sheetQueries.mediaListOf(query), sheet.customMedia).map(message => ({node: query, message})))
];

export const customMediaFindings = {within};
