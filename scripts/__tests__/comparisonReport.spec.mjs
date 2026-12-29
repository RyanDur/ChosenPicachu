import {describe, expect, test} from 'vitest';
import {comparisonReport} from '../lighthouse/comparisonReport.mjs';

describe('what a run says of its comparison', () => {
  test('should say how many pages were compared and how long it took', () => {
    const comparison = {pages: 43, pagesAtOnce: 4, milliseconds: 30_400};
    expect(comparisonReport.summary(comparison)).toBe('Compared 43 pages with the base\'s in 30 seconds, 4 at once');
  });
});
