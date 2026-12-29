import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {chartsPage, finger, galleryPage, siteFrame, sortableList, usersPage} from './__test_support';

test.describe('a reader on an upright phone', {tag: '@iPhone'}, () => {
  test('opens a row\'s actions from a finger that lands just off the toggle', async ({page}) => {
    const users = usersPage(page);
    await page.goto('users');
    await expect(users.firstRowActions).toBeVisible({timeout: 30_000});

    await finger.tap(page, users.firstRowActions);

    await expect(await users.theFirstRowsActions()).toBeVisible();
  });

  test('changes the price period from a finger that lands just off the toggle', async ({page}) => {
    const charts = chartsPage(page);
    await page.goto('demos/charts/the-workspace/');
    await expect(charts.periodToggle).toBeVisible({timeout: 30_000});

    await finger.tap(page, charts.periodToggle);
    await charts.period('week').tap();

    await expect(charts.periodToggle).toContainText('week');
  });

  test('lifts a list item from a press just beside its grip and moves it to a new seat', async ({page}) => {
    const list = sortableList(page);
    await page.goto('demos/drag-and-drop/the-same-moves-from-the-keyboard/');
    await expect(list.firstItem).toBeVisible();
    const first = await list.firstItem.textContent();

    await list.pressBesideAGripAndDropOnItsNeighbor();

    await expect.poll(() => list.firstItem.textContent()).not.toBe(first);
  });
});

test.describe('a reader on a phone held sideways', {tag: '@phoneSideways'}, () => {
  test('runs a search on a piece\'s page from a finger that lands just off its button', async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.answerEveryWallFromTheRecording();
    await page.goto('gallery/O9138?gallery-tab=vam');
    await siteFrame(page).hydrated();

    await gallery.searchField.fill('flowers');
    await finger.tap(page, gallery.submitSearch);

    await expect(page).toHaveURL(/gallery-search=flowers/);
  });

  test('clears the search on a piece\'s page from a finger that lands just off its button', async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.answerEveryWallFromTheRecording();
    await page.goto('gallery/O9138?gallery-tab=vam&gallery-search=lilies');
    await siteFrame(page).hydrated();

    await finger.tap(page, gallery.resetSearch);

    await expect(page).not.toHaveURL(/gallery-search=/);
  });
});
