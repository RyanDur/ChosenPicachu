import {expect, Locator, Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {arrivalPatience, chartsPage, dragSortTable, siteFrame, tableWorlds} from './__test_support';

const opensFromTheKeyboardClosesOnEscape = async (
  page: Page,
  at: string,
  toggle: Locator,
  menu: Locator
): Promise<void> => {
  await page.goto(at);
  await expect(toggle).toBeVisible({timeout: arrivalPatience});
  await siteFrame(page).hydrated();

  await toggle.focus();
  await page.keyboard.press('Enter');
  await expect(menu).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
};

test('the price period menu opens from the keyboard and closes on Escape', ({page}) =>
  opensFromTheKeyboardClosesOnEscape(page, 'demos/charts/the-workspace/', chartsPage(page).periodToggle, chartsPage(page).periodMenu));

test("a column's sort menu opens from the keyboard and closes on Escape", ({page}) => {
  const trades = dragSortTable(page, tableWorlds.stages[0].holder(page));

  return opensFromTheKeyboardClosesOnEscape(page, 'demos/tables/resize/', trades.sortToggle('trades'), trades.sortMenu('trades'));
});

for (const stage of tableWorlds.menuPart) {
  test(`a reader in a narrow window orders the rows from a column's sort menu in the ${stage.name} world`, {tag: ['@chromium', '@firefox']}, async ({page}) => {
    await page.setViewportSize({width: 320, height: 480});
    const trades = await tableWorlds.opened(page, stage, {patience: arrivalPatience});

    await trades.opensTheSortMenu('volume');
    await trades.sortMenuChoice('volume', 'descending').click();

    await expect(trades.columnHeader('volume')).toHaveAttribute('aria-sort', 'descending');
  });
}
