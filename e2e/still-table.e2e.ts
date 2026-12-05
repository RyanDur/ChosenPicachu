import {expect, Locator, Page} from '@playwright/test';
import {maybe} from '@ryandur/sand';
import {test} from './__test_support/journey';
import {market, pillSwitch, siteFrame} from './__test_support';

type World = 'react' | 'vanilla';
type Widths = 'sized' | 'dealt';

const stillTableIn = (page: Page, world: World): Locator =>
  (world === 'vanilla' ? page.getByTitle('the still table, in vanilla').contentFrame() : page)
    .getByRole('table', {name: 'Totals by lookback'});

const frameOrTableIn = (page: Page, world: World): Locator =>
  world === 'vanilla' ? page.getByTitle('the still table, in vanilla') : stillTableIn(page, world);

const vwapStartsAt = async (table: Locator): Promise<number> => {
  const vwap = table.getByRole('columnheader', {name: 'vwap'});
  await expect(vwap).toBeVisible();
  const box = await vwap.boundingBox();
  expect(box).not.toBeNull();
  return maybe(box).map(({x}) => x).orElse(Number.NaN);
};

const vwapAcrossAPress = async (page: Page, world: World, widths: Widths): Promise<readonly [number, number]> => {
  await market(page).answers();
  await page.goto(`demos/tables/the-still-table/?demos-world=${world}&demos-widths=${widths}&demos-numbers=set-1`);
  await siteFrame(page).hydrated();
  const table = stillTableIn(page, world);
  const tradesThisHour = table.getByRole('row', {name: /this hour/}).getByRole('cell').first();
  await expect(tradesThisHour).toHaveText('702');
  await expect(frameOrTableIn(page, world)).toBeVisible();
  const before = await vwapStartsAt(table);

  await page.getByRole('button', {name: 'show other numbers'}).click();

  await expect(tradesThisHour).toHaveText('755');
  return [before, await vwapStartsAt(table)];
};

test('a reader of the still table in React finds the market’s numbers in its cells', async ({page}) => {
  await market(page).answers();
  await page.goto('demos/tables/the-still-table/?demos-world=react');
  await siteFrame(page).hydrated();

  const thisHour = page.getByRole('table', {name: 'Totals by lookback'}).getByRole('row', {name: /this hour/});

  await expect(thisHour.getByRole('cell')).toHaveText(market(page).thisHour);
});

test('a reader of the still table in Vanilla finds the market’s numbers in its cells', async ({page}) => {
  await market(page).answers();
  await page.goto('demos/tables/the-still-table/?demos-world=vanilla');
  await siteFrame(page).hydrated();
  await expect(pillSwitch(page, 'world').pill('Vanilla')).toBeChecked();

  const frame = page.getByTitle('the still table, in vanilla').contentFrame();
  const thisHour = frame.getByRole('table', {name: 'Totals by lookback'}).getByRole('row', {name: /this hour/});

  await expect(thisHour.getByRole('cell')).toHaveText(market(page).thisHour);
});

test('a reader of the still table in Vanilla whose market refuses after the table is drawn sees the line saying so', async ({page}) => {
  const refused = Promise.withResolvers<void>();
  await page.route('**/trade-history/products/*/trades*', async route => {
    await refused.promise;
    await route.fulfill({status: 500, json: []});
  });
  await page.goto('demos/tables/the-still-table/?demos-world=vanilla');
  await siteFrame(page).hydrated();
  const stillTable = page.getByTitle('the still table, in vanilla');
  await stillTable.contentFrame().getByRole('table', {name: 'Totals by lookback'}).waitFor();

  refused.resolve();

  await expect(stillTable.contentFrame().getByText('The market didn’t answer. Reload to try again.')).toBeVisible();
});

test('a reader of the still table in Vanilla who asks for other numbers finds the first set in its cells', async ({page}) => {
  await market(page).answers();
  await page.goto('demos/tables/the-still-table/?demos-world=vanilla');
  await siteFrame(page).hydrated();
  const thisHour = page.getByTitle('the still table, in vanilla').contentFrame()
    .getByRole('table', {name: 'Totals by lookback'}).getByRole('row', {name: /this hour/});
  await expect(thisHour.getByRole('cell')).toHaveText(market(page).thisHour);

  await page.getByRole('button', {name: 'show other numbers'}).click();

  await expect(thisHour.getByRole('cell')).toHaveText(['702', '371', '331', '31.45', '$97,356.80', '+$31.70']);
});

test('a reader arriving at the second set in Vanilla keeps it after the market answers', async ({page}) => {
  const answered = Promise.withResolvers<void>();
  await market(page).answers();
  await page.route('**/trade-history/products/*/trades*', async route => {
    await answered.promise;
    await route.fallback();
  });
  await page.goto('demos/tables/the-still-table/?demos-world=vanilla&demos-numbers=set-2');
  await siteFrame(page).hydrated();
  const table = page.getByTitle('the still table, in vanilla').contentFrame()
    .getByRole('table', {name: 'Totals by lookback'});
  const thisHour = table.getByRole('row', {name: /this hour/});
  await expect(thisHour.getByRole('cell')).toHaveText(['755', '402', '353', '1031.45', '$97,360.11', '+$1,036.20']);

  const marketAnswered = page.waitForEvent('requestfinished', request => request.url().includes('/trade-history/'));
  answered.resolve();

  await marketAnswered;
  await expect(thisHour.getByRole('cell')).toHaveText(['755', '402', '353', '1031.45', '$97,360.11', '+$1,036.20']);
});

test('a reader of Order the rows by a measure in Vanilla finds the market’s numbers, whatever set the address carries',
  async ({page}) => {
    await market(page).answers();
    await page.goto('demos/tables/menu/?demos-world=vanilla&demos-numbers=set-2');
    await siteFrame(page).hydrated();

    await expect(stillTableIn(page, 'vanilla').getByRole('row', {name: /this hour/}).getByRole('cell'))
      .toHaveText(market(page).thisHour);
  });

test('a reader of the still table in React, its columns sized by what is in them, sees vwap move with the numbers',
  async ({page}) => {
    const [before, after] = await vwapAcrossAPress(page, 'react', 'sized');

    expect(after).not.toBe(before);
  });

test('a reader of the still table in React, its columns dealt by the style sheet, sees vwap hold still', async ({page}) => {
  const [before, after] = await vwapAcrossAPress(page, 'react', 'dealt');

  expect(after).toBe(before);
});

test('a reader of the still table in Vanilla, its columns sized by what is in them, sees vwap move with the numbers',
  async ({page}) => {
    const [before, after] = await vwapAcrossAPress(page, 'vanilla', 'sized');

    expect(after).not.toBe(before);
  });

test('a reader of the still table in Vanilla, its columns dealt by the style sheet, sees vwap hold still',
  async ({page}) => {
    const [before, after] = await vwapAcrossAPress(page, 'vanilla', 'dealt');

    expect(after).toBe(before);
  });
