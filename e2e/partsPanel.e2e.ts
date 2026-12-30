import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {partsPanel} from './__test_support/partsPanel';
import {tablesDemo} from './__test_support';

test('a reader opens a shared link with the parts hidden, brings them back to choose one, and hides them again to read on', {tag: ['@iPhone', '@desktop']}, async ({page}) => {
  const panel = partsPanel(page);

  await test.step('opens the link, and finds the parts hidden with their count and Show parts', async () => {
    await panel.openTab('demos/tables/?demos-parts=hidden');

    await expect(panel.offerToShow).toBeVisible();
    await expect(panel.countInWords).toBeVisible();
    await expect.soft(panel.navigation).toBeHidden();
  });

  await test.step('shows the parts and follows one', async () => {
    await panel.show();
    await tablesDemo(page).partLink('Slice the design into stories').click();

    await expect(page).toHaveURL(/\/demos\/tables\/the-slices\/\?demos-parts=shown$/);
    await expect(panel.headingTitled('Slice the design into stories')).toBeVisible();
  });

  await test.step('hides the parts, and their count and Show parts stay', async () => {
    await panel.hide();

    await expect(panel.navigation).toBeHidden();
    await expect(panel.countInWords).toBeVisible();
    await expect.soft(panel.offerToShow).toBeVisible();
  });

  await test.step('goes on to the next part, where the parts are still hidden and its world dial shows', async () => {
    await panel.goToNext();

    await expect(page).toHaveURL(/\/demos\/tables\/the-still-table\/\?demos-parts=hidden$/);
    await expect(panel.headingTitled('Read the market in a table')).toBeVisible();
    await expect(panel.offerToShow).toBeVisible();
    await expect(panel.navigation).toBeHidden();
    await expect.soft(panel.world).toBeVisible();
  });

  await test.step('goes Back, and the parts are still hidden', async () => {
    await page.goBack();

    await expect(panel.headingTitled('Slice the design into stories')).toBeVisible();
    await expect(panel.offerToShow).toBeVisible();
    await expect.soft(panel.navigation).toBeHidden();
  });

  await test.step('goes to the tab’s own page, where the parts are still hidden', async () => {
    await panel.goToTablesTab();

    await expect(page).toHaveURL(/\/demos\/tables\/\?demos-parts=hidden$/);
    await expect(panel.headingTitled('Start with the need')).toBeVisible();
    await expect(panel.offerToShow).toBeVisible();
    await expect.soft(panel.navigation).toBeHidden();
  });

  await test.step('goes Back and shows the parts, with the part they are on marked', async () => {
    await page.goBack();
    await expect(panel.headingTitled('Slice the design into stories')).toBeVisible();
    await panel.show();

    await expect(panel.navigation).toBeVisible();
    await expect.soft(tablesDemo(page).partLink('Slice the design into stories')).toHaveAttribute('aria-current', 'page');
  });
});
