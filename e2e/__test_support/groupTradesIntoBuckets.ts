import type {Page} from '@playwright/test';

export const groupTradesIntoBuckets = (page: Page) => {
  const chart = page.getByRole('region', {name: 'The chart, drawn by the feed'});
  return {
    chart,
    drawing: chart.getByRole('figure', {name: 'The drawing · 240 across, 80 down, and the volume under it'})
  };
};
