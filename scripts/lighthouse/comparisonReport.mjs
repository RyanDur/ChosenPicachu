const seconds = milliseconds => Math.round(milliseconds / 1000);

/**
 * @param {{pages: number, pagesAtOnce: number, milliseconds: number}} comparison
 * @returns {string}
 */
const summary = ({pages, pagesAtOnce, milliseconds}) =>
  `Compared ${pages} pages with the base's in ${seconds(milliseconds)} seconds, ${pagesAtOnce} at once`;

export const comparisonReport = {summary};
