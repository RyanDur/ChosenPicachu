import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {dragSortTable, pillSwitch, tableWorlds} from './__test_support';

test('the world dial takes the react table away and puts the vanilla frame in its place, which reads to a screen reader the same: its caption, its headers on both axes and no stray image', async ({page}) => {
  const tables = tableWorlds.card(page);
  const reactTable = await tableWorlds.opened(page, tableWorlds.resizePartInReact);
  const told = await reactTable.reading();
  expect(told).toContain('- table "Live totals by lookback":');
  expect(told.filter(line => line.startsWith('- img'))).toEqual([]);

  await pillSwitch(page, 'world').choose('Vanilla');

  await expect(tables.vanillaTable).toBeVisible();
  await expect(tables.ownTables).toHaveCount(0);
  const vanillaTable = dragSortTable(page, tableWorlds.resizePartInVanilla.holder(page));
  await expect.poll(vanillaTable.reading).toEqual(told);
});

test('the part Widen a column says the table could not be assembled when its script never arrives', async ({page}) => {
  await page.route('**/assets/widenedColumnsAssembly-*.js', route => route.abort());

  await page.goto('demos/tables/resize/?demos-world=vanilla');

  await expect(tableWorlds.card(page).couldNotBeAssembled).toBeVisible();
});
