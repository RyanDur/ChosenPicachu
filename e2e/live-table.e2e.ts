import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {market, pillSwitch, siteFrame} from './__test_support';

test('a reader of the live table in React finds the market’s numbers in its cells', async ({page}) => {
  await market(page).answers();
  await market(page).keepsItsFeedQuiet();
  await page.goto('demos/tables/the-live-table-and-the-store/?demos-world=react');
  await siteFrame(page).hydrated();

  const thisHour = page.getByRole('region', {name: 'the live table'})
    .getByRole('table', {name: 'Totals by lookback'}).getByRole('row', {name: /this hour/});

  await expect(thisHour.getByRole('cell')).toHaveText(market(page).thisHour);
});

test('a reader of the live table in Vanilla finds the market’s numbers in its cells', async ({page}) => {
  await market(page).answers();
  await market(page).keepsItsFeedQuiet();
  await page.goto('demos/tables/the-live-table-and-the-store/?demos-world=vanilla');
  await siteFrame(page).hydrated();
  await expect(pillSwitch(page, 'world').pill('Vanilla')).toBeChecked();

  const frame = page.getByTitle('the live table, in vanilla').contentFrame();
  const thisHour = frame.getByRole('region', {name: 'the live table'})
    .getByRole('table', {name: 'Totals by lookback'}).getByRole('row', {name: /this hour/});

  await expect(thisHour.getByRole('cell')).toHaveText(market(page).thisHour);
});

test('a reader of the live table in Vanilla whose market refuses sees the line saying so', async ({page}) => {
  await market(page).refuses();
  await page.goto('demos/tables/the-live-table-and-the-store/?demos-world=vanilla');
  await siteFrame(page).hydrated();

  const frame = page.getByTitle('the live table, in vanilla').contentFrame();

  await expect(frame.getByText('The market didn’t answer. Reload to try again.')).toBeVisible();
});

test('a reader of the live table in Vanilla reads under it how many trades the store holds', async ({page}) => {
  await market(page).answers();
  await market(page).keepsItsFeedQuiet();
  await page.goto('demos/tables/the-live-table-and-the-store/?demos-world=vanilla');
  await siteFrame(page).hydrated();

  await expect(page.getByText(/^2 trades held\. The last write changed \d+ of 30 cells\.$/)).toBeVisible();
});

test('a reader of the live table in Vanilla reads above it what the store holds, on the path of a trade', async ({page}) => {
  await market(page).answers();
  await market(page).keepsItsFeedQuiet();
  await page.goto('demos/tables/the-live-table-and-the-store/?demos-world=vanilla');
  await siteFrame(page).hydrated();

  const path = page.getByRole('list', {name: 'The path of a trade'});

  await expect(path.getByRole('listitem').filter({hasText: '3 · the store'})).toHaveText(/2 trades in the last hour/);
});

test('a reader of the live table in Vanilla reads on the path of a trade that a delivery arrived', async ({page}) => {
  await page.goto('demos/tables/the-live-table-and-the-store/?demos-world=vanilla');
  await siteFrame(page).hydrated();

  const path = page.getByRole('list', {name: 'The path of a trade'});

  await expect(path.getByRole('listitem').filter({hasText: '2 · an action'}).getByRole('paragraph'))
    .toHaveText(/^tradesArrived: /);
});

test('a reader of the live table in Vanilla reads on the path of a trade how many cells were written', async ({page}) => {
  await page.goto('demos/tables/the-live-table-and-the-store/?demos-world=vanilla');
  await siteFrame(page).hydrated();

  const path = page.getByRole('list', {name: 'The path of a trade'});

  await expect(path.getByRole('listitem').filter({hasText: '5 · the table'}).getByRole('paragraph'))
    .toHaveText(/^[1-9]\d* of 30 cells written$/);
});
