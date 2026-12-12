import {expect, type Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {
  addressTrail, chartsPage, documentScrollY, hydration, pillSwitch, pressTab, siteFrame, tablesDemo, twoFramesLater
} from './__test_support';

test('a link saved to the old Development address lands on its Practice tab, and Back returns to where it was followed from',
  async ({page}) => {
    await page.goto('');
    await expect(page.getByRole('heading', {level: 1, name: 'The three languages'})).toBeVisible();

    await page.goto('development/?tab=presentation');

    await expect(page.getByRole('heading', {level: 1, name: 'Practice Presentation'})).toBeVisible();
    await expect(page).toHaveURL(/\/practice\/presentation\/$/);

    await page.goBack();

    await expect(page.getByRole('heading', {level: 1, name: 'The three languages'})).toBeVisible();
  });

test('a link saved to an old demos tab lands on that tab\'s own address, its dials kept under their new names from the start',
  async ({page}) => {
    const trail = addressTrail(page);
    await page.goto('demos/?tab=tables&world=vanilla');

    await expect(page.getByRole('heading', {level: 1, name: 'Demos Tables'})).toBeVisible();
    await expect(page).toHaveURL(/\/demos\/tables\/\?demos-world=vanilla$/);
    expect(trail.searchesAt('/demos/tables/')).toEqual(['?demos-world=vanilla']);
  });

test('a link saved with an old name and a setting the demos no longer offer settles with the new name, and the old name never comes back',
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

test('a link saved to an old tables tutorial address lands on that tutorial, and Back returns to where it was followed from',
  async ({page}) => {
    await page.goto('');
    await expect(page.getByRole('heading', {level: 1, name: 'The three languages'})).toBeVisible();

    await page.goto('demos/tables/?tut=menu&world=vanilla');

    await expect(tablesDemo(page).tutorials.title('Order the rows by a measure')).toBeVisible();
    await expect(page).toHaveURL(/\/demos\/tables\/menu\/\?demos-world=vanilla$/);

    await page.goBack();

    await expect(page.getByRole('heading', {level: 1, name: 'The three languages'})).toBeVisible();
  });

test('a link saved with the drag sort tab\'s retired lazy pace lands on Making room, on the drop, and Back returns to where it was followed from',
  async ({page}) => {
    await page.goto('');
    await expect(page.getByRole('heading', {level: 1, name: 'The three languages'})).toBeVisible();

    await page.goto('demos/drag-and-drop/?demos-pace=lazy');

    await expect(page).toHaveURL(/\/demos\/drag-and-drop\/making-room\/\?demos-makes-room=drop$/);
    await expect(page.getByRole('radio', {name: 'on the drop'})).toBeChecked();

    await page.goBack();

    await expect(page.getByRole('heading', {level: 1, name: 'The three languages'})).toBeVisible();
  });

test('a link saved with the drag sort tab\'s retired static motion lands on Sliding the neighbors, the item jumping there',
  async ({page}) => {
    await page.goto('demos/drag-and-drop/?motion=static');

    await expect(page).toHaveURL(/\/demos\/drag-and-drop\/sliding-the-neighbors\/\?demos-changes-place=jumps$/);
    await expect(page.getByRole('radio', {name: 'jumps there'})).toBeChecked();
  });

test('a link saved to the Drag sort part\'s address lands on Move a column, its build kept under its new name from the start',
  async ({page}) => {
    const trail = addressTrail(page);
    await page.goto('demos/tables/sort/?world=vanilla');

    await expect(tablesDemo(page).tutorials.title('Move a column')).toBeVisible();
    await expect(page).toHaveURL(/\/demos\/tables\/column\/\?demos-world=vanilla$/);
    expect(trail.searchesAt('/demos/tables/column/')).toEqual(['?demos-world=vanilla']);
  });

test('a link saved to the Drag sort part\'s row story lands on Move a row, at the story', async ({page}) => {
  await page.goto('demos/tables/sort/#sort-row-story');

  await expect(tablesDemo(page).tutorials.title('Move a row')).toBeVisible();
  await expect(page).toHaveURL(/\/demos\/tables\/row\/#sort-row-story$/);
});

test('a keyboard reader who follows a link saved to the row story is one Tab from how we will know it is done',
  async ({page}) => {
    await page.goto('demos/tables/sort/#sort-row-story');
    await expect(page.getByRole('region', {name: 'The trader can move a row', exact: true})).toBeFocused();

    await pressTab(page);

    await expect(page.getByRole('region', {name: 'How we will know it is done', exact: true})
      .getByRole('link', {name: 'examples', exact: true})).toBeFocused();
  });

test('Back from the story\'s page after a saved story link returns to the page the link was followed from',
  async ({page}) => {
    await page.goto('');
    await expect(page.getByRole('heading', {level: 1, name: 'The three languages'})).toBeVisible();
    await page.goto('demos/tables/?living=store');
    await expect(page).toHaveURL(/\/demos\/tables\/the-live-table-and-the-store\/$/);

    await page.goBack();

    await expect(page.getByRole('heading', {level: 1, name: 'The three languages'})).toBeVisible();
  });

test('a link saved to an old tables story with the drag sort tab\'s retired pace lands on the part that story is built in, in one move',
  async ({page}) => {
    const trail = addressTrail(page);
    const saved = '?demos-pace=lazy';
    await page.goto(`demos/tables/${saved}#living-still-story`);

    await expect(page).toHaveURL(/\/demos\/tables\/the-still-table\/$/);
    await siteFrame(page).hydrated();
    expect(trail.searchesAt('/demos/tables/')).toEqual([saved]);
  });

test('a link saved to one story while the address named another lands on the part that story is built in',
  async ({page}) => {
    await page.goto('demos/tables/?living=flow#living-still-story');

    await expect(page).toHaveURL(/\/demos\/tables\/the-still-table\/$/);
    await expect(page.getByRole('heading', {level: 2, name: 'Read the market in a table'})).toBeVisible();
  });

test('a link saved with the drag sort tab\'s retired origin lands on The item left behind, the item kept as the link saved it',
  async ({page}) => {
    await page.goto('demos/drag-and-drop/?demos-origin=keep');

    await expect(page).toHaveURL(/\/demos\/drag-and-drop\/the-item-left-behind\/\?demos-left-behind=stays$/);
    await expect(page.getByRole('radio', {name: 'stays'})).toBeChecked();
  });

test('a link saved to the drag sort tab\'s retired keyboard story lands on The same moves from the keyboard',
  async ({page}) => {
    await page.goto('demos/drag-and-drop/#native-keyboard-story');

    await expect(page).toHaveURL(/\/demos\/drag-and-drop\/the-same-moves-from-the-keyboard\/$/);
    await expect(page.getByRole('heading', {level: 2, name: 'The same moves from the keyboard'})).toBeVisible();
  });

test('a link saved to the drag sort tab\'s retired held-in-state step lands on Making room', async ({page}) => {
  await page.goto('demos/drag-and-drop/#step-held-in-state');

  await expect(page).toHaveURL(/\/demos\/drag-and-drop\/making-room\/$/);
  await expect(page.getByRole('heading', {level: 2, name: 'Making room: as we hover, or on the drop'})).toBeVisible();
});

test('a link saved to a retired station of the drag sort tab lands at the top of part 1, the fragment dropped',
  async ({page}) => {
    await page.goto('demos/drag-and-drop/#station-2');

    await expect(page).toHaveURL(/\/demos\/drag-and-drop\/$/);
    await siteFrame(page).hydrated();
    await twoFramesLater(page);
    expect(await documentScrollY(page)).toBe(0);
  });

type ScrolledBeforeItsScript = {readonly scrolledTo: number; readonly release: () => Promise<boolean>};

const scrolledBeforeItsScriptRuns = async (page: Page, address: string): Promise<ScrolledBeforeItsScript> => {
  const script = hydration(page);
  await script.holdBack(address);
  await page.goto(address);
  await page.mouse.wheel(0, 400);
  await expect.poll(() => documentScrollY(page)).toBeGreaterThan(0);
  return {scrolledTo: await documentScrollY(page), release: script.release};
};

test('a reader who scrolls a tables part opened from a link with a retired choice keeps their place once the choice is dropped',
  async ({page}) => {
    const {scrolledTo, release} = await scrolledBeforeItsScriptRuns(page, 'demos/tables/the-still-table/?sort=menu');

    await release();

    await expect(page).toHaveURL(/\/demos\/tables\/the-still-table\/$/);
    await siteFrame(page).hydrated();
    await twoFramesLater(page);
    expect(await documentScrollY(page)).toBeGreaterThanOrEqual(scrolledTo);
  });

test('a reader who scrolls part 1 of the drag sort tab, opened from a link with the retired eager pace, keeps their place once the pace is dropped',
  async ({page}) => {
    const {scrolledTo, release} = await scrolledBeforeItsScriptRuns(page, 'demos/drag-and-drop/?demos-pace=eager');

    await release();

    await expect(page).toHaveURL(/\/demos\/drag-and-drop\/$/);
    await siteFrame(page).hydrated();
    await twoFramesLater(page);
    expect(await documentScrollY(page)).toBeGreaterThanOrEqual(scrolledTo);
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
    await expect(page.getByRole('heading', {level: 2, name: 'Draw the chart'})).toBeVisible();
  });

  test('finds the candles drawn and chosen at a link saved to the old candles page', async ({page}) => {
    await page.goto('demos/charts/candles/');

    await expect(page.getByRole('region', {name: 'A candle for each bucket'})).toBeVisible();
    expect(await pillSwitch(page, 'The chart this tutorial builds').chosen()).toBe('candles');
  });

  test('finds the first chart part at a link saved to its old address', async ({page}) => {
    const answer = await page.goto('demos/charts/draw-the-chart/');

    expect(answer?.status()).toBe(200);
    await expect(page.getByRole('heading', {level: 2, name: 'Draw the chart'})).toBeVisible();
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

const anOldChartPageOpensTheFirstPart = async (page: Page, kind: string, chosen: string): Promise<void> => {
  await page.goto(`demos/charts/${kind}/`);

  await expect(page).toHaveURL(new RegExp(`/demos/charts/\\?demos-builds=${kind}$`));
  await siteFrame(page).hydrated();
  expect(await pillSwitch(page, 'The chart this tutorial builds').chosen()).toBe(chosen);
};

test('a link saved to the old price line page opens the first chart part with the price line chosen',
  ({page}) => anOldChartPageOpensTheFirstPart(page, 'price', 'the price line'));

test('a link saved to the old candles page opens the first chart part with candles chosen',
  ({page}) => anOldChartPageOpensTheFirstPart(page, 'candles', 'candles'));

test('a link saved to the old pressure page opens the first chart part with pressure chosen',
  ({page}) => anOldChartPageOpensTheFirstPart(page, 'pressure', 'pressure'));

test('a link saved to the old pie page opens the first chart part with the pie chosen',
  ({page}) => anOldChartPageOpensTheFirstPart(page, 'pie', 'the pie'));

test('a link saved to the old first chart part opens it at the tab, keeping its choices and its place', async ({page}) => {
  await page.goto('demos/charts/draw-the-chart/?demos-builds=candles#draw-the-chart-heading');

  await expect(page).toHaveURL(/\/demos\/charts\/\?demos-builds=candles#draw-the-chart-heading$/);
  await siteFrame(page).hydrated();
  expect(await pillSwitch(page, 'The chart this tutorial builds').chosen()).toBe('candles');
});

test('a desk saved at the tab with the old name for its charts opens the workspace with that desk', async ({page}) => {
  await page.goto('demos/charts/?charts=price,pie');

  await expect(page).toHaveURL(/\/demos\/charts\/the-workspace\/\?demos-charts=price,pie$/);
  await expect(chartsPage(page).doorway('Price line')).toBeVisible();
  await expect(chartsPage(page).doorway('Pie')).toBeVisible();
});

test('a link at the tab carrying the charts’ new name stays on the first part', async ({page}) => {
  await page.goto('demos/charts/?demos-charts=price,pie');
  await siteFrame(page).hydrated();

  await expect(page).toHaveURL(/\/demos\/charts\/\?demos-charts=price,pie$/);
  await expect(page.getByRole('heading', {level: 2, name: 'Draw the chart'})).toBeVisible();
});

test('an address with no page answers that it is not found, and says there is no such room', async ({page}) => {
  const answer = await page.goto('nowhere/');

  expect(answer?.status()).toBe(404);
  await expect(siteFrame(page).title).toHaveText('No such room');
});

test('the old address of the game that was never built answers that it is not found', async ({page}) => {
  const answer = await page.goto('games/colorGame');

  expect(answer?.status()).toBe(404);
  await expect(siteFrame(page).title).toHaveText('No such room');
});
