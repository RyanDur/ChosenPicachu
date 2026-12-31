import {existsSync, readFileSync} from 'node:fs';
import {join, relative} from 'node:path';
import {repository} from '../repository.mjs';
import {styleText} from '../syntax/index.mjs';
import {breakpointNames} from './breakpointNames.mjs';
import {customMedia} from './customMedia.mjs';
import {sheetQueries} from './sheetQueries.mjs';

/** @typedef {import('./breakpointNames.mjs').Breakpoint} Breakpoint */
/** @typedef {{node: import('postcss').Node, message: string}} Finding */
/**
 * @typedef {object} ReadSheet
 * @property {import('postcss').Root} root
 * @property {import('postcss').AtRule[]} queries
 * @property {string[]} ownBreakpoints the breakpoints listed as this sheet's own
 * @property {string[]} listedSheets every sheet with breakpoints of its own listed
 * @property {Breakpoint[]} widths
 * @property {Breakpoint[]} heights
 * @property {Breakpoint[]} inLines the heights counted in the reader's lines
 * @property {import('./customMedia.mjs').CustomMedia[]} customMedia
 * @property {boolean} namesBreakpoints whether this is the sheet that names them, spacing.css
 */

/**
 * @param {string} sheet
 * @returns {boolean}
 */
const isInRepository = sheet => existsSync(join(repository.root, sheet));

/**
 * @param {import('postcss').Root} root
 * @param {{breakpointsFrom: string, own: Record<string, string[]>}} listed
 * @returns {ReadSheet}
 */
const of = (root, {breakpointsFrom, own}) => {
  const spacing = styleText.withoutComments(readFileSync(breakpointsFrom, 'utf8'));
  const inLines = breakpointNames.heightsInLinesIn(spacing);
  const sheet = relative(repository.root, root.source?.input.file ?? '');
  return {
    root, inLines,
    queries: sheetQueries.within(root),
    ownBreakpoints: own[sheet] ?? [],
    listedSheets: Object.keys(own),
    widths: breakpointNames.widthsIn(spacing),
    heights: [...breakpointNames.heightsInPxIn(spacing), ...inLines],
    customMedia: customMedia.definedIn(spacing),
    namesBreakpoints: sheet === relative(repository.root, breakpointsFrom)
  };
};

export const sheetReadings = {of, isInRepository};
