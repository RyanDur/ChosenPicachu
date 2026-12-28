import {Locator, expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {assertionPatience} from './__test_support/patience';
import {
  boxOf, chessDashboard, demosPage, feedbackOn, friendsTab, practicePage, recordPage, scrolling, siteFrame,
  standInFriends, standInLichess, wheel, zIndexTab
} from './__test_support';

const topOf = async (part: Locator): Promise<number> => (await boxOf(part)).y;
const risesAbove = async (part: Locator, mark: number): Promise<void> =>
  expect(async () => expect(await topOf(part)).toBeLessThan(mark)).toPass({timeout: assertionPatience});

test('going back shows the link the reader left from', {
  tag: ['@phone', '@phoneSideways', '@iPadUpright', '@iPadSideways', '@desktop', '@iPadSidewaysWindow', '@iPadUprightWindow']
}, async ({page}) => {
  await page.goto('record/');
  const away = recordPage(page).linkToTheDemos;
  await away.scrollIntoViewIfNeeded();
  await expect(recordPage(page).timelineStory(1)).not.toBeInViewport();

  await away.click();
  await expect(demosPage(page).tabs).toBeVisible();
  await page.goBack();

  await expect(recordPage(page).linkToTheDemos).toBeInViewport();
});

test.describe('a keyboard and a mouse', {tag: ['@desktop', '@iPadSidewaysWindow', '@iPadUprightWindow']}, () => {
  test('Page Down moves the page straight after it arrives', async ({page}) => {
    await page.goto('demos/tables/');
    const opening = demosPage(page).partTitle('Start with the need');
    await expect(opening).toBeVisible();
    const before = await topOf(opening);

    await page.keyboard.press('PageDown');

    await risesAbove(opening, before);
  });

  test('a tab switch keeps the tabs where they were on screen', async ({page}) => {
    await page.goto('demos/tables/the-live-table-and-the-store/');
    await siteFrame(page).hydrated();
    await demosPage(page).section('the live table').scrollIntoViewIfNeeded();
    await expect.poll(() => scrolling.documentY(page)).toBeGreaterThan(0);
    const tabs = demosPage(page).tabs;
    const where = await topOf(tabs);

    await scrolling.clickWhereItIs(page, demosPage(page).tab('Z-index'));

    await expect(zIndexTab(page).partLink('Why Third is on top')).toBeAttached();
    await scrolling.twoFramesLater(page);
    expect(await topOf(tabs)).toBe(where);
  });

  test('a reader partway down the Structure tab who presses Behavior keeps their place on the page', async ({page, browserName}) => {
    test.skip(browserName === 'webkit', 'WebKit cuts the scroll while the size container is laid out short, on main as well (the lead, 2026-12-28)');
    await page.goto('practice/structure/');
    await siteFrame(page).hydrated();
    await practicePage(page).part('From the content to the element').scrollIntoViewIfNeeded();
    await expect.poll(() => scrolling.documentY(page)).toBeGreaterThan(0);
    const where = await scrolling.documentAtRest(page);

    await scrolling.clickWhereItIs(page, practicePage(page).tab('Behavior'));

    await expect(practicePage(page).title('Behavior')).toBeAttached();
    expect(await scrolling.documentAtRest(page)).toBe(where);
  });

  test('the wheel moves the page, and an open Feedback dialog holds it still', async ({page}) => {
    await page.goto('demos/tables/the-live-table-and-the-store/');
    await siteFrame(page).hydrated();
    const held = demosPage(page).partTitle('Watch the market live');
    await held.scrollIntoViewIfNeeded();
    await held.hover();
    const before = await scrolling.documentY(page);
    expect(await wheel.documentDown(page, 200)).toBeGreaterThan(before);
    await scrolling.clickWhereItIs(page, feedbackOn(page).open);
    await expect(feedbackOn(page).dialog).toBeVisible();
    const where = await scrolling.documentY(page);

    await page.mouse.wheel(0, 1000);

    await scrolling.twoFramesLater(page);
    expect(await scrolling.documentY(page)).toBe(where);
  });
});

test.describe('a chess player signed in, in a window too short for either tab', {tag: '@desktop'}, () => {
  test.skip(({browserName}) => browserName === 'webkit',
    'WebKit cuts the scroll while the size container is laid out short, on main as well (the lead, 2026-12-28)');
  test.beforeEach(async ({page, context}) => {
    await page.setViewportSize({width: 390, height: 600});
    await standInLichess.answersFor(context, 'Ryan_D');
    await standInFriends.follows(context, standInFriends.manyOf(23));
    await friendsTab.opensSignedIn(page);
    await expect(friendsTab.list(page)).toBeVisible();
  });

  test('keeps their place on the page when they press Games partway down Friends', async ({page}) => {
    const where = await wheel.documentDown(page, 100);
    expect(where).toBeGreaterThan(0);

    await scrolling.clickWhereItIs(page, friendsTab.tab(page, 'Games'));

    await expect(chessDashboard.newGame(page)).toBeAttached();
    expect(await scrolling.documentAtRest(page)).toBe(where);
  });

  test('keeps their place on the page when they press Friends partway down Games', async ({page}) => {
    await friendsTab.tab(page, 'Games').click();
    await expect(chessDashboard.newGame(page)).toBeAttached();
    const where = await wheel.documentDown(page, 100);
    expect(where).toBeGreaterThan(0);

    await scrolling.clickWhereItIs(page, friendsTab.tab(page, 'Friends'));

    await expect(friendsTab.list(page)).toBeAttached();
    expect(await scrolling.documentAtRest(page)).toBe(where);
  });
});
