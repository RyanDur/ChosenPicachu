import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {partsPanel} from './__test_support/partsPanel';
import {chartsPage, siteFrame} from './__test_support';

test('a reader on a phone held sideways, with the parts hidden, scrolls to the chart, and the bar has scrolled away', async ({page}) => {
  await page.setViewportSize({width: 667, height: 375});
  await page.goto('demos/charts/?demos-parts=hidden');
  await siteFrame(page).hydrated();
  await expect(partsPanel(page).showParts).toBeInViewport();
  const chart = chartsPage(page).drawingOfTheClosingPrices;

  await chart.scrollIntoViewIfNeeded();

  await expect(chart).toBeInViewport();
  await expect(partsPanel(page).showParts).not.toBeInViewport();
});
