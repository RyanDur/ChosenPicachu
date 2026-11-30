import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {partFoot, pillSwitch, pressTab, siteFrame} from './__test_support';

const chooser = 'The chart this tutorial builds';

const theCandles = {name: 'A candle for each bucket'};

test('a reader chooses candles on the first chart part and finds them again after a reload', async ({page}) => {
  await page.goto('demos/charts/draw-the-chart/');

  await pillSwitch(page, chooser).choose('candles');
  await expect(page.getByRole('region', theCandles)).toBeVisible();
  await page.reload();

  await expect(page.getByRole('region', theCandles)).toBeVisible();
});

test('a reader opens a copied address that chose candles and finds candles chosen', async ({page}) => {
  await page.goto('demos/charts/draw-the-chart/?builds=candles');
  await siteFrame(page).hydrated();

  expect(await pillSwitch(page, chooser).chosen()).toBe('candles');
});

test('a reader who chose candles goes on to the next part and back by its foot, and finds candles still drawn', async ({page}) => {
  await page.goto('demos/charts/draw-the-chart/?builds=candles');
  await siteFrame(page).hydrated();

  await partFoot(page).link('Next: 2. Price line').click();
  await expect(page).toHaveURL(/demos\/charts\/price\//);
  await siteFrame(page).hydrated();
  await partFoot(page).link('Previous: 1. Draw the chart').click();

  await expect(page.getByRole('region', theCandles)).toBeVisible();
});

test('a reader with the parts hidden chooses candles from the bar', async ({page}) => {
  await page.goto('demos/charts/draw-the-chart/?parts=hidden');

  await pillSwitch(page, chooser).choose('candles');

  await expect(page.getByRole('region', theCandles)).toBeVisible();
});

test('a keyboard reader on a narrow phone with the parts hidden tabs from the chosen chart to Show parts', async ({page}) => {
  await page.setViewportSize({width: 280, height: 800});
  await page.goto('demos/charts/draw-the-chart/?parts=hidden');
  await siteFrame(page).hydrated();
  await page.getByRole('group', {name: chooser}).getByRole('radio', {checked: true}).focus();

  await pressTab(page);

  await expect(page.getByRole('button', {name: 'Show parts'})).toBeFocused();
});

test('a reader with the parts shown reads the chooser\'s caption above it in the panel', async ({page}) => {
  await page.goto('demos/charts/draw-the-chart/');
  await siteFrame(page).hydrated();

  await expect(page.getByRole('group', {name: chooser}).getByText(chooser)).toBeInViewport();
});

test('a reader with the parts hidden finds the chooser in the bar without a caption', async ({page}) => {
  await page.goto('demos/charts/draw-the-chart/?parts=hidden');
  await siteFrame(page).hydrated();

  await expect(page.getByRole('group', {name: chooser}).getByText(chooser)).not.toBeInViewport();
});
