import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {partsPanel} from './__test_support/partsPanel';
import {chartsPage, partFoot, siteFrame} from './__test_support';

const theCandles = 'A candle for each bucket';

test('a reader who chose candles goes on to the next part and back by its foot, and finds candles still drawn', async ({page}) => {
  await page.goto('demos/charts/?demos-builds=candles');
  await siteFrame(page).hydrated();

  await partFoot(page).link('Next: 2. Open a socket').click();
  await expect(page).toHaveURL(/demos\/charts\/open-a-socket\//);
  await siteFrame(page).hydrated();
  await partFoot(page).link('Previous: 1. Draw the chart').click();

  await expect(chartsPage(page).region(theCandles)).toBeVisible();
});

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
