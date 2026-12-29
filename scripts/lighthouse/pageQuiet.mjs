// Lighthouse waits on a throttled phone for a longer quiet than Playwright's half second, so a chunk that a timer or a
// slow fixture asks for late, or one that a late chunk imports, would be missed without a longer quiet of our own
const quietMilliseconds = 2000;
const mostQuietRounds = 10;

/**
 * The page's own lists, which grow as it loads.
 * @typedef {{asked: readonly string[], answered: readonly string[]}} Load
 */

/**
 * @param {Load} load
 * @param {(milliseconds: number) => Promise<void>} wait
 * @param {number} rounds
 * @returns {Promise<boolean>}
 */
const quietWithin = async (load, wait, rounds) => {
  const asked = load.asked.length;
  const allAnswered = load.answered.length === asked;
  await wait(quietMilliseconds);
  return (allAnswered && load.asked.length === asked) || (rounds > 1 && quietWithin(load, wait, rounds - 1));
};

/**
 * @param {Load} load
 * @param {(milliseconds: number) => Promise<void>} wait
 * @returns {Promise<boolean>}
 */
const reached = (load, wait) => quietWithin(load, wait, mostQuietRounds);

export const pageQuiet = {reached};
