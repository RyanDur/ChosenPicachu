import {not} from '@ryandur/sand';
import {breakpointNames} from './breakpointNames.mjs';
import {namedBreakpointsMessages} from './namedBreakpointsMessages.mjs';
import {sheetReadings} from './sheetReadings.mjs';

/** @typedef {import('./sheetReadings.mjs').ReadSheet} ReadSheet */
/** @typedef {import('./sheetReadings.mjs').Finding} Finding */

/**
 * @param {string[]} names
 * @param {ReadSheet['widths']} defined
 * @param {string} unit
 * @returns {string[]}
 */
const undefinedAmong = (names, defined, unit) => names
  .filter(name => not(defined.some(found => found.name === name)))
  .map(name => namedBreakpointsMessages.undefinedInSpacing(name, unit));

/**
 * @param {ReadSheet} sheet
 * @returns {Finding[]} in spacing.css alone, each held name it lacks and each sheet listed that is gone
 */
const within = ({root, widths, heights, inLines, listedSheets, namesBreakpoints}) => namesBreakpoints ? [
  ...listedSheets.filter(listed => not(sheetReadings.isInRepository(listed)))
    .map(listed => namedBreakpointsMessages.gone(listed)),
  ...undefinedAmong(breakpointNames.widths, widths, 'em'),
  ...undefinedAmong(breakpointNames.heights, heights, 'px'),
  ...undefinedAmong(breakpointNames.heightsInLines, inLines, 'em')
].map(message => ({node: root, message})) : [];

export const spacingFindings = {within};
