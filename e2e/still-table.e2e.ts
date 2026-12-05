import {expect, Locator, Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {market, pillSwitch, siteFrame} from './__test_support';

type World = 'react' | 'vanilla';

const stillTableIn = (page: Page, world: World): Locator =>
  (world === 'vanilla' ? page.getByTitle('the still table, in vanilla').contentFrame() : page)
    .getByRole('table', {name: 'Totals by lookback'});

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

  answered.resolve();

  await expect(table).toHaveAttribute('aria-busy', 'false');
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
