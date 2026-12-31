import {not} from '@ryandur/sand';
import {namedBreakpointsMessages} from './namedBreakpointsMessages.mjs';
import {queriedFeatures} from './queriedFeatures.mjs';
import {sizeFeatures} from './sizeFeatures.mjs';
import {textSize} from './textSize.mjs';

/** @typedef {import('./sheetReadings.mjs').ReadSheet} ReadSheet */
/** @typedef {import('./sheetReadings.mjs').Finding} Finding */

/**
 * @param {import('postcss').AtRule} query
 * @param {ReadSheet['inLines']} inLines
 * @returns {string[]}
 */
const heldFeaturesIn = (query, inLines) => sizeFeatures.within(query)
  .filter(queriedFeatures.readableIn(query))
  .filter(feature => not(queriedFeatures.isWidthInCh(query)(feature)
    || queriedFeatures.isHeightInTextSize(query, inLines)(feature)))
  .map(feature => queriedFeatures.isWidthInPx(query)(feature) ? textSize.pxAsEm(feature) : feature);

/**
 * @param {ReadSheet} sheet
 * @param {import('postcss').AtRule} query
 * @param {string} feature
 * @returns {string[]}
 */
const strayMessages = ({widths, heights, ownBreakpoints}, query, feature) => {
  const named = (queriedFeatures.asksHeight(feature) ? heights : widths).map(({measure}) => measure);
  const inContainer = queriedFeatures.asksContainer(query);
  const allowed = [...(inContainer ? named.map(textSize.emAsPx) : named), ...ownBreakpoints];
  return queriedFeatures.measuresIn(feature)
    .filter(found => not(allowed.includes(found)) && not(ownBreakpoints.includes(textSize.emAsPx(found))))
    .map(found => inContainer && found.endsWith('em') && named.includes(found)
      ? namedBreakpointsMessages.emInContainer(found, textSize.emAsPx(found))
      : namedBreakpointsMessages.stray(found));
};

/**
 * @param {ReadSheet} sheet
 * @returns {Finding[]} each breakpoint that is neither named nor the sheet's own
 */
const strays = sheet => sheet.queries.flatMap(query => heldFeaturesIn(query, sheet.inLines)
  .flatMap(feature => strayMessages(sheet, query, feature))
  .map(message => ({node: query, message})));

/**
 * @param {ReadSheet} sheet
 * @returns {Finding[]} each breakpoint listed as the sheet's own that it no longer breaks at
 */
const unused = ({root, queries, ownBreakpoints, inLines}) => {
  const broken = queries.flatMap(query => sizeFeatures.within(query)
    .filter(queriedFeatures.readableIn(query))
    .flatMap(feature => [feature, queriedFeatures.inItsNamedUnit(query, inLines)(feature)])
    .flatMap(queriedFeatures.measuresIn));
  return ownBreakpoints.filter(listed => not(broken.includes(listed)))
    .map(listed => ({node: root, message: namedBreakpointsMessages.unused(listed)}));
};

/** @type {(sheet: ReadSheet) => Finding[]} */
const within = sheet => [...strays(sheet), ...unused(sheet)];

export const breakpointFindings = {within};
