import {not} from '@ryandur/sand';

/**
 * @template Page, Comparison
 * @param {readonly Page[]} pages
 * @param {(page: Page) => Promise<Comparison>} compare
 * @param {number} pagesAtOnce
 * @returns {Promise<Comparison[]>}
 */
const compared = async (pages, compare, pagesAtOnce) => not(pages.length) ? [] : [
  ...await Promise.all(pages.slice(0, pagesAtOnce).map(compare)),
  ...await compared(pages.slice(pagesAtOnce), compare, pagesAtOnce)
];

/**
 * @template Page
 * @param {readonly {page: Page, same: boolean}[]} comparisons
 * @returns {Page[]}
 */
const changed = comparisons => comparisons.filter(({same}) => not(same)).map(({page}) => page);

export const pagesToAudit = {compared, changed};
