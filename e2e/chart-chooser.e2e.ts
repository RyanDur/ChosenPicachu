import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {partsPanel} from './__test_support/parts-panel';
import {chartsPage, partFoot, pillSwitch, pressTab, siteFrame} from './__test_support';

const chooser = 'The chart this tutorial builds';

const theCandles = 'A candle for each bucket';

test('a reader chooses candles on the first chart part and finds them again after a reload', async ({page}) => {
  await page.goto('demos/charts/');

  await pillSwitch(page, chooser).choose('candles');
  await expect(chartsPage(page).region(theCandles)).toBeVisible();
  await page.reload();

  await expect(chartsPage(page).region(theCandles)).toBeVisible();
});

test('a reader opens a copied address that chose candles and finds candles chosen', async ({page}) => {
  await page.goto('demos/charts/?demos-builds=candles');
  await siteFrame(page).hydrated();

  expect(await pillSwitch(page, chooser).chosen()).toBe('candles');
});

test('a reader who chose candles goes on to the next part and back by its foot, and finds candles still drawn', async ({page}) => {
  await page.goto('demos/charts/?demos-builds=candles');
  await siteFrame(page).hydrated();

  await partFoot(page).link('Next: 2. Open a socket').click();
  await expect(page).toHaveURL(/demos\/charts\/open-a-socket\//);
  await siteFrame(page).hydrated();
  await partFoot(page).link('Previous: 1. Draw the chart').click();

  await expect(chartsPage(page).region(theCandles)).toBeVisible();
});

test('a reader with the parts hidden chooses candles from the bar', async ({page}) => {
  await page.goto('demos/charts/?demos-parts=hidden');

  await pillSwitch(page, chooser).choose('candles');

  await expect(chartsPage(page).region(theCandles)).toBeVisible();
});

test('a keyboard reader on a narrow phone with the parts hidden tabs from the chosen chart to Show parts', async ({page}) => {
  await page.setViewportSize({width: 280, height: 800});
  await page.goto('demos/charts/?demos-parts=hidden');
  await siteFrame(page).hydrated();
  await pillSwitch(page, chooser).chosenPill.focus();

  await pressTab(page);

  await expect(partsPanel(page).showParts).toBeFocused();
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
