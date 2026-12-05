import {not} from '@ryandur/sand';

/**
 * @template Page
 * @param {readonly Page[]} pages
 * @param {(page: Page) => Promise<boolean>} sameInBoth
 * @returns {Promise<Page[]>}
 */
const differing = async (pages, sameInBoth) => {
  /** @type {(left: readonly Page[]) => Promise<boolean[]>} */
  const sameInTurn = async left => not(left.length) ? []
    : [await sameInBoth(left[0]), ...await sameInTurn(left.slice(1))];
  const same = await sameInTurn(pages);
  return pages.filter((_, at) => not(same[at]));
};

export const pagesToAudit = {differing};
