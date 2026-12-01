import {expect, Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {pillSwitch, siteFrame} from './__test_support';

const NOW = 1700000000000;

const trades = [
  {trade_id: 2, price: '50002.00', size: '0.25', side: 'buy', time: new Date(NOW).toISOString()},
  {trade_id: 1, price: '50001.00', size: '0.10', side: 'sell', time: new Date(NOW - 30 * 60000).toISOString()}
];

const marketAnswers = async (page: Page): Promise<void> => {
  await page.route('**/trade-history/products/*/trades*', route => route.fulfill({json: trades}));
};

test('a reader of the still table in React finds the market’s numbers in its cells', async ({page}) => {
  await marketAnswers(page);
  await page.goto('demos/tables/the-still-table/?world=react');
  await siteFrame(page).hydrated();

  const thisHour = page.getByRole('table', {name: 'Totals by lookback'}).getByRole('row', {name: /this hour/});

  await expect(thisHour.getByRole('cell')).toHaveText(['2', '1', '1', '0.35', '$50,001.71', '+$1.00']);
});

test('a reader of the still table in Vanilla finds the market’s numbers in its cells', async ({page}) => {
  await marketAnswers(page);
  await page.goto('demos/tables/the-still-table/?world=vanilla');
  await siteFrame(page).hydrated();
  await expect(pillSwitch(page, 'world').pill('Vanilla')).toBeChecked();

  const frame = page.getByTitle('the still table, in vanilla').contentFrame();
  const thisHour = frame.getByRole('table', {name: 'Totals by lookback'}).getByRole('row', {name: /this hour/});

  await expect(thisHour.getByRole('cell')).toHaveText(['2', '1', '1', '0.35', '$50,001.71', '+$1.00']);
});
