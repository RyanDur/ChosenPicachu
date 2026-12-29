const seconds = milliseconds => Math.round(milliseconds / 1000);

/**
 * @param {{pages: number, pagesAtOnce: number, atOnceMilliseconds: number, inTurnMilliseconds: number}} comparison
 * @returns {string}
 */
const summary = ({pages, pagesAtOnce, atOnceMilliseconds, inTurnMilliseconds}) =>
  `Compared ${pages} pages with the base's in ${seconds(atOnceMilliseconds)} seconds, ${pagesAtOnce} at once, and again in ${
    seconds(inTurnMilliseconds)} seconds, one at a time`;

/**
 * @param {readonly string[]} pages
 * @returns {string}
 */
const warning = pages => '::warning title=The two comparisons disagree::Comparing pages several at once found '
  + `something else than one at a time did, so these are audited if either found them changed: ${pages.join(', ')}`;

export const comparisonReport = {summary, warning};
