import {expect, type Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {bannerPlacementExhibit, focusRing, hydration, paintWait, documentScroll, siteFrame} from './__test_support';

const address = 'demos/z-index/lets-build-this-feature/';

const savesBeforeScript = async (page: Page): Promise<void> => {
  await hydration(page).holdBack(`${address}?demos-banner-goes=down`);
  await page.goto(`${address}?demos-banner-goes=down`);
  await bannerPlacementExhibit(page).saves();
};

test('with nothing set, Save opens the banner in the middle of the window', async ({page}) => {
  const exhibit = bannerPlacementExhibit(page);
  await page.goto(address);

  await exhibit.saves();

  await expect(exhibit.banner).toBeVisible();
  await expect.poll(exhibit.placeInWindow).toEqual({down: 'middle', across: 'middle'});
});

test('with a side set, Save opens the banner in the middle of the window', async ({page}) => {
  await page.emulateMedia({reducedMotion: 'reduce'});
  const exhibit = bannerPlacementExhibit(page);
  await page.goto(`${address}?demos-banner-from=left`);
  await siteFrame(page).hydrated();

  await exhibit.saves();

  await expect(exhibit.banner).toBeVisible();
  await expect.poll(exhibit.placeInWindow).toEqual({down: 'middle', across: 'middle'});
});

test('with the bottom right place chosen, Save lands the banner at the window’s bottom right corner', async ({page}) => {
  const exhibit = bannerPlacementExhibit(page);
  await page.goto(address);
  await siteFrame(page).hydrated();

  await exhibit.landsAt('at the bottom right corner');
  await exhibit.saves();

  await expect(exhibit.banner).toBeVisible();
  await expect.poll(exhibit.placeInWindow).toEqual({down: 'bottom', across: 'right'});
});

test('the banner stays open through a press elsewhere on the little page', async ({page}) => {
  const exhibit = bannerPlacementExhibit(page);
  await page.goto(address);
  await exhibit.saves();

  await exhibit.pressesLittlePage();

  await expect(exhibit.banner).toBeVisible();
});

test('the banner closes when its × is pressed', async ({page}) => {
  const exhibit = bannerPlacementExhibit(page);
  await page.goto(address);
  await exhibit.saves();

  await exhibit.dismisses();

  await expect(exhibit.banner).toBeHidden();
});

test('with the side set for a reader who asks for less motion, the exhibit says the banner opens without a slide', async ({page}) => {
  await page.emulateMedia({reducedMotion: 'reduce'});
  const exhibit = bannerPlacementExhibit(page);

  await page.goto(`${address}?demos-banner-from=left`);
  await siteFrame(page).hydrated();

  await expect(exhibit.bannerStatus).toHaveText(
    'The banner opens in the middle of the window, and stays until we press ×.', {useInnerText: true});
});

test('with “below” chosen, closing the only banner leaves no empty list, and Save brings a banner back', async ({page}) => {
  const exhibit = bannerPlacementExhibit(page);
  await page.goto(`${address}?demos-banner-goes=down`);
  await siteFrame(page).hydrated();
  await exhibit.saves();

  await exhibit.dismisses();

  await expect(exhibit.lists).toHaveCount(0);

  await exhibit.saves();

  await expect(exhibit.news).toHaveCount(1);
  await expect(exhibit.news).toBeVisible();
});

test('with four banners up and “below” chosen, closing the first and pressing Save adds the new banner below the last', async ({page}) => {
  const exhibit = bannerPlacementExhibit(page);
  await page.goto(`${address}?demos-banner-goes=down`);
  await siteFrame(page).hydrated();
  for (const _ of [1, 2, 3, 4]) await exhibit.saves();
  await exhibit.dismissesBanner('Saved.');

  await exhibit.saves();

  await expect(exhibit.news).toHaveText([/^Copied\./, /^Sent\./, /^Synced\./, /^Saved\./]);
  await expect.poll(exhibit.eachBelowPrevious).toBe(true);
});

test('a reader who closes one banner with the mouse and the next with Enter sees the focus on the one after', {tag: '@firefox'}, async ({page}) => {
  const exhibit = bannerPlacementExhibit(page);
  await page.goto(`${address}?demos-banner-goes=down`);
  await siteFrame(page).hydrated();
  for (const _ of [1, 2, 3]) await exhibit.saves();
  await exhibit.dismissesBanner('Saved.');
  await expect(exhibit.dismissOf('Copied.')).toBeFocused();

  await page.keyboard.press('Enter');

  await expect(exhibit.dismissOf('Sent.')).toBeFocused();
  await expect.poll(() => focusRing.shownOn(exhibit.dismissOf('Sent.'))).toBe(true);
});

test('closing the last banner with the mouse leaves the page where the reader scrolled it', async ({page}) => {
  const exhibit = bannerPlacementExhibit(page);
  await page.goto(`${address}?demos-banner-goes=down`);
  await siteFrame(page).hydrated();
  await exhibit.saves();
  await exhibit.wheelsPageDown();
  const scrolled = await documentScroll.y(page);
  expect(scrolled).toBeGreaterThan(0);

  await exhibit.dismissesBanner('Saved.');

  await expect(exhibit.news).toHaveCount(0);
  await paintWait.twoFrames(page);
  expect(await documentScroll.y(page)).toBe(scrolled);
});

test('with “below” in the address and a banner opened before the page’s script ran, the next Save adds a second below it', {tag: '@serverRendered'}, async ({page}) => {
  const exhibit = bannerPlacementExhibit(page);
  await savesBeforeScript(page);
  await hydration(page).release();
  await siteFrame(page).hydrated();

  await exhibit.saves();

  await expect(exhibit.news).toHaveText([/^Saved\./, /^Copied\./]);
  await expect.poll(exhibit.eachBelowPrevious).toBe(true);
});

test('with one banner up, choosing “to the left” and pressing Save adds a second banner left of the first, and Tab from Save meets the second first', async ({page}) => {
  const exhibit = bannerPlacementExhibit(page);
  await page.goto(address);
  await siteFrame(page).hydrated();
  await exhibit.saves();
  await exhibit.goes('to the left');

  await exhibit.saves();

  await expect(exhibit.news).toHaveText([/^Copied\./, /^Saved\./]);
  await expect.poll(exhibit.eachRightOfPrevious).toBe(true);

  await exhibit.tabsOnFromSave();

  await expect(exhibit.dismissOf('Copied.')).toBeFocused();
});

test('with two banners up, a press in the gap between them reaches the button beneath', async ({page}) => {
  const exhibit = bannerPlacementExhibit(page);
  await page.goto(`${address}?demos-banner-goes=down`);
  await siteFrame(page).hydrated();
  await exhibit.saves();
  await exhibit.saves();

  await exhibit.pressesToRightThroughBannerGap();

  await expect(exhibit.toRightButton).toHaveAttribute('aria-pressed', 'true');
});
