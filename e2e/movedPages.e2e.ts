import {expect, type Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {
  addressTrail, demosPage, hydration, pillSwitch, scrolling, siteFrame, tablesDemo
} from './__test_support';

test('a link saved with an old name and a setting the demos no longer offer settles with the new name, and the old name never comes back', {tag: '@serverRendered'},
  async ({page}) => {
    const trail = addressTrail(page);
    const saved = '?style=static&demos-side=bottom';
    await page.goto(`demos/accordions/${saved}`);

    await expect(page).toHaveURL(/\/demos\/accordions\/\?demos-fold-motion=static$/);
    await siteFrame(page).hydrated();
    const [opened, ...after] = trail.searchesAt('/demos/accordions/');
    expect(opened).toBe(saved);
    expect(after.filter(search => /[?&]style=/.test(search))).toEqual([]);
  });

type ScrolledBeforeItsScript = {readonly scrolledTo: number; readonly release: () => Promise<boolean>};

const scrolledBeforeItsScriptRuns = async (page: Page, address: string): Promise<ScrolledBeforeItsScript> => {
  const script = hydration(page);
  await script.holdBack(address);
  await page.goto(address);
  await page.mouse.wheel(0, 400);
  await expect.poll(() => scrolling.documentY(page)).toBeGreaterThan(0);
  return {scrolledTo: await scrolling.documentY(page), release: script.release};
};

test('a reader who scrolls a tables part opened from a link with a retired choice keeps their place once the choice is dropped', {tag: '@serverRendered'},
  async ({page}) => {
    const {scrolledTo, release} = await scrolledBeforeItsScriptRuns(page, 'demos/tables/the-still-table/?sort=menu');

    await release();

    await expect(page).toHaveURL(/\/demos\/tables\/the-still-table\/$/);
    await siteFrame(page).hydrated();
    await scrolling.twoFramesLater(page);
    expect(await scrolling.documentY(page)).toBeGreaterThanOrEqual(scrolledTo);
  });

test.describe('a reader with script turned off', () => {
  test.use({javaScriptEnabled: false});

  test('follows a link saved to an old tables tutorial address to the tables tab and its parts', async ({page}) => {
    const {tutorials, partLink} = tablesDemo(page);

    await page.goto('demos/tables/?tut=menu');

    await expect(partLink('Order the rows by a measure')).toBeVisible();
    await expect(tutorials.title('Order the rows by a measure')).toHaveCount(0);
  });

  test('finds the first chart part at a link saved to the old candles page', async ({page}) => {
    const answer = await page.goto('demos/charts/candles/');

    expect(answer?.status()).toBe(200);
    await expect(demosPage(page).partTitle('Draw the chart')).toBeVisible();
  });

  test('finds the candles drawn and chosen at a link saved to the old candles page', async ({page}) => {
    await page.goto('demos/charts/candles/');

    await expect(demosPage(page).section('A candle for each bucket')).toBeVisible();
    expect(await pillSwitch(page, 'The chart this tutorial builds').chosen()).toBe('candles');
  });

  test('finds the first chart part at a link saved to its old address', async ({page}) => {
    const answer = await page.goto('demos/charts/draw-the-chart/');

    expect(answer?.status()).toBe(200);
    await expect(demosPage(page).partTitle('Draw the chart')).toBeVisible();
  });

  test('follows a link saved to the Drag sort part\'s address to Move a column', async ({page}) => {
    await page.goto('demos/tables/sort/');

    await expect(tablesDemo(page).tutorials.title('Move a column')).toBeVisible();
  });

  test('follows a link saved to a story on the tables tab to the tables tab and its link to the story\'s page',
    async ({page}) => {
      const {tutorials, partLink} = tablesDemo(page);

      await page.goto('demos/tables/?living=still');

      await expect(partLink('Read the market in a table')).toBeVisible();
      await expect(tutorials.title('Read the market in a table')).toHaveCount(0);
    });
});
