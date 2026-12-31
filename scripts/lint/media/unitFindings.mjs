import {has, not} from '@ryandur/sand';
import {namedBreakpointsMessages} from './namedBreakpointsMessages.mjs';
import {queriedFeatures} from './queriedFeatures.mjs';
import {sizeFeatures} from './sizeFeatures.mjs';
import {textSize} from './textSize.mjs';

/** @typedef {import('./sheetReadings.mjs').ReadSheet} ReadSheet */
/** @typedef {import('./sheetReadings.mjs').Finding} Finding */

/**
 * @param {string} feature
 * @param {string[]} ownBreakpoints
 * @returns {string}
 */
const widthInPx = (feature, ownBreakpoints) => {
  const listedInPx = queriedFeatures.measuresIn(feature).filter(found => ownBreakpoints.includes(found));
  return has(listedInPx)
    ? namedBreakpointsMessages.ownWidthInPx(feature, textSize.pxAsEm(feature), listedInPx.map(textSize.pxAsEm))
    : namedBreakpointsMessages.widthInPx(feature, textSize.pxAsEm(feature));
};

/**
 * @param {string} feature
 * @param {ReadSheet['inLines']} inLines
 * @returns {string}
 */
const heightInTextSize = (feature, inLines) => {
  const unit = textSize.unitOf(queriedFeatures.strayInTextSize(feature, inLines).join(' '));
  return namedBreakpointsMessages.heightInTextSize(feature, unit,
    unit === 'em' ? queriedFeatures.heightAsPx(feature, inLines) : 'it in px');
};

/**
 * @param {ReadSheet} sheet
 * @returns {Finding[]} each size feature written in a unit its query can't hold it to
 */
const within = ({queries, ownBreakpoints, inLines}) => queries.flatMap(query => {
  const features = sizeFeatures.within(query);
  return [
    ...features.filter(feature => not(queriedFeatures.readableIn(query)(feature)))
      .map(feature => namedBreakpointsMessages.unreadable(feature)),
    ...features.filter(queriedFeatures.isWidthInPx(query)).map(feature => widthInPx(feature, ownBreakpoints)),
    ...features.filter(queriedFeatures.isWidthInCh(query)).map(feature => namedBreakpointsMessages.widthInCh(feature)),
    ...features.filter(queriedFeatures.isHeightInTextSize(query, inLines))
      .map(feature => heightInTextSize(feature, inLines))
  ].map(message => ({node: query, message}));
});

export const unitFindings = {within};
