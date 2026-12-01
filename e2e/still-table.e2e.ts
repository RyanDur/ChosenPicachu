import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {market, pillSwitch, siteFrame} from './__test_support';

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
