import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {market, pillSwitch, siteFrame, stillTables} from './__test_support';

test('a reader of the still table in React finds the market’s numbers in its cells', async ({page}) => {
  await market(page).answers();
  await page.goto('demos/tables/the-still-table/?demos-world=react');
  await siteFrame(page).hydrated();

  await expect(stillTables.react(page).thisHour).toHaveText(market(page).thisHour);
});

test('a reader of the still table in Vanilla finds the market’s numbers in its cells', async ({page}) => {
  await market(page).answers();
  await page.goto('demos/tables/the-still-table/?demos-world=vanilla');
  await siteFrame(page).hydrated();
  await expect(pillSwitch(page, 'world').pill('Vanilla')).toBeChecked();

  await expect(stillTables.vanilla(page).thisHour).toHaveText(market(page).thisHour);
});

test('a reader of the still table in Vanilla whose market refuses after the table is drawn sees the line saying so', async ({page}) => {
  const refused = Promise.withResolvers<void>();
  await page.route('**/trade-history/products/*/trades*', async route => {
    await refused.promise;
    await route.fulfill({status: 500, json: []});
  });
  await page.goto('demos/tables/the-still-table/?demos-world=vanilla');
  await siteFrame(page).hydrated();
  const vanilla = stillTables.vanilla(page);
  await vanilla.table.waitFor();

  refused.resolve();

  await expect(vanilla.refusal).toBeVisible();
});

test('a reader of the still table in Vanilla who asks for other numbers finds the first set in its cells', async ({page}) => {
  await market(page).answers();
  await page.goto('demos/tables/the-still-table/?demos-world=vanilla');
  await siteFrame(page).hydrated();
  const {thisHour} = stillTables.vanilla(page);
  await expect(thisHour).toHaveText(market(page).thisHour);

  await page.getByRole('button', {name: 'show other numbers'}).click();

  await expect(thisHour).toHaveText(['702', '371', '331', '31.45', '$97,356.80', '+$31.70']);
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
  const {thisHour} = stillTables.vanilla(page);
  await expect(thisHour).toHaveText(['755', '402', '353', '1031.45', '$97,360.11', '+$1,036.20']);

  const marketAnswered = page.waitForEvent('requestfinished', request => request.url().includes('/trade-history/'));
  answered.resolve();

  await marketAnswered;
  await expect(thisHour).toHaveText(['755', '402', '353', '1031.45', '$97,360.11', '+$1,036.20']);
});

test('a reader of Order the rows by a measure in Vanilla finds the market’s numbers, whatever set the address carries',
  async ({page}) => {
    await market(page).answers();
    await page.goto('demos/tables/menu/?demos-world=vanilla&demos-numbers=set-2');
    await siteFrame(page).hydrated();

    await expect(stillTables.vanilla(page).thisHour).toHaveText(market(page).thisHour);
  });

test('a reader of the still table in React, its columns sized by what is in them, sees vwap move with the numbers',
  async ({page}) => {
    const still = stillTables.react(page);
    await still.open('sized');
    await expect(still.thisHour.first()).toHaveText('702');
    const before = await still.vwapStartsAt();

    await still.showOtherNumbers();

    await expect(still.thisHour.first()).toHaveText('755');
    expect(await still.vwapStartsAt()).not.toBe(before);
  });

test('a reader of the still table in React, its columns dealt by the style sheet, sees vwap hold still', async ({page}) => {
  const still = stillTables.react(page);
  await still.open('dealt');
  await expect(still.thisHour.first()).toHaveText('702');
  const before = await still.vwapStartsAt();

  await still.showOtherNumbers();

  await expect(still.thisHour.first()).toHaveText('755');
  expect(await still.vwapStartsAt()).toBe(before);
});

test('a reader of the still table in Vanilla, its columns sized by what is in them, sees vwap move with the numbers',
  async ({page}) => {
    const still = stillTables.vanilla(page);
    await still.open('sized');
    await expect(still.thisHour.first()).toHaveText('702');
    const before = await still.vwapStartsAt();

    await still.showOtherNumbers();

    await expect(still.thisHour.first()).toHaveText('755');
    expect(await still.vwapStartsAt()).not.toBe(before);
  });

test('a reader of the still table in Vanilla, its columns dealt by the style sheet, sees vwap hold still',
  async ({page}) => {
    const still = stillTables.vanilla(page);
    await still.open('dealt');
    await expect(still.thisHour.first()).toHaveText('702');
    const before = await still.vwapStartsAt();

    await still.showOtherNumbers();

    await expect(still.thisHour.first()).toHaveText('755');
    expect(await still.vwapStartsAt()).toBe(before);
  });
