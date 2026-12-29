import {describe, expect, test} from 'vitest';
import {comparisonReport} from '../lighthouse/comparisonReport.mjs';

describe('what a run says of its comparison', () => {
  test('should say how many pages were compared and how long each way took', () => {
    const comparison = {pages: 43, pagesAtOnce: 4, atOnceMilliseconds: 30_400, inTurnMilliseconds: 115_600};
    expect(comparisonReport.summary(comparison))
      .toBe('Compared 43 pages with the base\'s in 30 seconds, 4 at once, and again in 116 seconds, one at a time');
  });

  test('should warn of the pages the two ways disagree on, by name', () => {
    expect(comparisonReport.warning(['users', 'menu-tutorial']))
      .toMatch(/^::warning title=.+::.*users, menu-tutorial/);
  });
});
