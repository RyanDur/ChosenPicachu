import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {demosPage, siteFrame, stillTables} from './__test_support';

const demos = ['Z-index', 'Drag sort', 'Charts', 'Tables', 'Accordions'];

test.describe('a width between a phone\'s and a desk\'s', {tag: ['@iPadUpright', '@iPad11Upright', '@splitViewWide', '@justPastAPhone']}, () => {
  test('opens each demos tab in turn', async ({page}) => {
    await page.goto('demos/');

    for (const demo of demos) {
      await test.step(demo, async () => {
        await demosPage(page).tab(demo).click();
        await expect(demosPage(page).whatTheTabShows(demo)).toBeVisible();
      });
    }
  });
});

test.describe('a width narrower than the still table, its columns dealt', {tag: ['@splitViewWide', '@justPastAPhone']}, () => {
  test('scrolls the wide table to its last column', async ({page}) => {
    await page.goto('demos/tables/the-still-table/?demos-widths=dealt');
    await siteFrame(page).hydrated();
    const still = stillTables.react(page);
    await still.table.hover();

    await page.mouse.wheel(2000, 0);

    await expect(still.lastColumn).toBeInViewport({ratio: 1});
  });
});
