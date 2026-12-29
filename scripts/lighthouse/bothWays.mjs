import {pagesToAudit} from './pagesToAudit.mjs';

/**
 * @template Page
 * @typedef {{page: Page, same: boolean, files: {head: string[], base: string[]}}} Comparison
 */

const foundIn = ({same, files}) => JSON.stringify({same, files});

/**
 * @template Page
 * @param {readonly Comparison<Page>[]} atOnce
 * @param {readonly Comparison<Page>[]} inTurn
 * @returns {Page[]}
 */
const changed = (atOnce, inTurn) =>
  pagesToAudit.changed(atOnce.map(({page, same}, at) => ({page, same: same && inTurn[at].same})));

/**
 * @template Page
 * @param {readonly Comparison<Page>[]} atOnce
 * @param {readonly Comparison<Page>[]} inTurn
 * @returns {Page[]}
 */
const disagreed = (atOnce, inTurn) =>
  atOnce.filter((comparison, at) => foundIn(comparison) !== foundIn(inTurn[at])).map(({page}) => page);

export const bothWays = {changed, disagreed};
