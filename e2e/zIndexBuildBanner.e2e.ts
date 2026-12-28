import {expect, type Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {bannerWindowsEdge, focusRing, hydration, scrolling, siteFrame} from './__test_support';

const address = 'demos/z-index/lets-build-this-feature/';

const savesBeforeTheScriptRuns = async (page: Page): Promise<void> => {
  await hydration(page).holdBack(`${address}?demos-banner-goes=down`);
  await page.goto(`${address}?demos-banner-goes=down`);
  await bannerWindowsEdge(page).saves();
};

test('the banner starts closed', async ({page}) => {
  const exhibit = bannerWindowsEdge(page);

  await page.goto(address);

  await expect(exhibit.closedBanner).toHaveCount(1);
  await expect(exhibit.closedBanner).toBeHidden();
});

test('with nothing set, Save opens the banner in the middle of the window', async ({page}) => {
  const exhibit = bannerWindowsEdge(page);
  await page.goto(address);

  await exhibit.saves();

  await expect(exhibit.banner).toBeVisible();
  await expect.poll(exhibit.placeInTheWindow).toEqual({down: 'middle', across: 'middle'});
});

test('with a side set, Save opens the banner in the middle of the window', async ({page}) => {
  await page.emulateMedia({reducedMotion: 'reduce'});
  const exhibit = bannerWindowsEdge(page);
  await page.goto(`${address}?demos-banner-from=left`);
  await siteFrame(page).hydrated();

  await exhibit.saves();

  await expect(exhibit.banner).toBeVisible();
  await expect.poll(exhibit.placeInTheWindow).toEqual({down: 'middle', across: 'middle'});
});

test('with the bottom right place chosen, Save lands the banner at the window’s bottom right corner', async ({page}) => {
  const exhibit = bannerWindowsEdge(page);
  await page.goto(address);
  await siteFrame(page).hydrated();

  await exhibit.landsAt('at the bottom right corner');
  await exhibit.saves();

  await expect(exhibit.banner).toBeVisible();
  await expect.poll(exhibit.placeInTheWindow).toEqual({down: 'bottom', across: 'right'});
});

test('with a place chosen, picking the middle opens the banner in the middle of the window again', async ({page}) => {
  const exhibit = bannerWindowsEdge(page);
  await page.goto(`${address}?demos-banner-lands=bottom-right`);
  await siteFrame(page).hydrated();

  await exhibit.landsAt('in the middle');
  await exhibit.saves();

  await expect(exhibit.banner).toBeVisible();
  await expect.poll(exhibit.placeInTheWindow).toEqual({down: 'middle', across: 'middle'});
});

test('pressing the middle while the banner already lands there adds no step for Back to undo', async ({page}) => {
  const exhibit = bannerWindowsEdge(page);
  await page.goto('demos/z-index/');
  await page.goto(address);
  await siteFrame(page).hydrated();

  await exhibit.landsAt('in the middle');
  await page.goBack();

  await expect(page).toHaveURL(/\/demos\/z-index\/$/);
});

test('the banner stays open through a press elsewhere on the little page', async ({page}) => {
  const exhibit = bannerWindowsEdge(page);
  await page.goto(address);
  await exhibit.saves();

  await exhibit.pressesTheLittlePage();

  await expect(exhibit.banner).toBeVisible();
});

test('the banner stays open when Save is pressed again', async ({page}) => {
  const exhibit = bannerWindowsEdge(page);
  await page.goto(address);
  await exhibit.saves();

  await exhibit.saves();

  await expect(exhibit.banner).toBeVisible();
});

test('the banner closes when its × is pressed', async ({page}) => {
  const exhibit = bannerWindowsEdge(page);
  await page.goto(address);
  await exhibit.saves();

  await exhibit.dismisses();

  await expect(exhibit.banner).toBeHidden();
});

test('with the side set and motion allowed, the exhibit says the banner slides in from that side', async ({page}) => {
  await page.emulateMedia({reducedMotion: 'no-preference'});
  const exhibit = bannerWindowsEdge(page);

  await page.goto(`${address}?demos-banner-from=left`);
  await siteFrame(page).hydrated();

  await expect(exhibit.whatItDid).toHaveText(
    'The banner opens in the middle of the window, sliding in from the left, and stays until we press ×.', {useInnerText: true});
});

test('with the side set for a reader who asks for less motion, the exhibit says the banner opens without a slide', async ({page}) => {
  await page.emulateMedia({reducedMotion: 'reduce'});
  const exhibit = bannerWindowsEdge(page);

  await page.goto(`${address}?demos-banner-from=left`);
  await siteFrame(page).hydrated();

  await expect(exhibit.whatItDid).toHaveText(
    'The banner opens in the middle of the window, and stays until we press ×.', {useInnerText: true});
});

test('before the page’s script runs, the sides the banner comes from are disabled; once it runs, a press sets one', async ({page}) => {
  const exhibit = bannerWindowsEdge(page);
  await hydration(page).holdBack(address);
  await page.goto(address);

  await expect(exhibit.sides).toHaveCount(4);
  await expect(exhibit.side('top')).toBeDisabled();
  await expect(exhibit.side('right')).toBeDisabled();
  await expect(exhibit.side('bottom')).toBeDisabled();
  await expect(exhibit.side('left')).toBeDisabled();
  await hydration(page).release();

  const left = exhibit.side('left');
  await left.click();

  await expect(left).toHaveAttribute('aria-pressed', 'true');
});

test('with “below” chosen and one banner up, Save adds a second banner below the first', async ({page}) => {
  const exhibit = bannerWindowsEdge(page);
  await page.goto(`${address}?demos-banner-goes=down`);
  await siteFrame(page).hydrated();
  await exhibit.saves();

  await exhibit.saves();

  await expect(exhibit.news).toHaveText([/^Saved\./, /^Copied\./]);
  await expect.poll(exhibit.eachBelowTheOneBefore).toBe(true);
});

test('with a direction chosen, Save adds Saved., Copied., Sent. and Synced. in turn, and no more than four show', async ({page}) => {
  const exhibit = bannerWindowsEdge(page);
  await page.goto(`${address}?demos-banner-goes=right`);
  await siteFrame(page).hydrated();

  for (const _ of [1, 2, 3, 4, 5]) await exhibit.saves();

  await expect(exhibit.news).toHaveText([/^Saved\./, /^Copied\./, /^Sent\./, /^Synced\./]);
});

test('with two banners up, pressing × on the first closes only that banner, and the other stays', async ({page}) => {
  const exhibit = bannerWindowsEdge(page);
  await page.goto(`${address}?demos-banner-goes=down`);
  await siteFrame(page).hydrated();
  await exhibit.saves();
  await exhibit.saves();

  await exhibit.dismissesThe('Saved.');

  await expect(exhibit.news).toHaveText([/^Copied\./]);
});

test('with “below” chosen, closing the only banner leaves no empty list, and Save brings a banner back', async ({page}) => {
  const exhibit = bannerWindowsEdge(page);
  await page.goto(`${address}?demos-banner-goes=down`);
  await siteFrame(page).hydrated();
  await exhibit.saves();

  await exhibit.dismisses();

  await expect(exhibit.lists).toHaveCount(0);

  await exhibit.saves();

  await expect(exhibit.news).toHaveCount(1);
  await expect(exhibit.news).toBeVisible();
});

test('emptying where a new banner goes closes the banners, and the next Save shows the single banner', async ({page}) => {
  const exhibit = bannerWindowsEdge(page);
  await page.goto(`${address}?demos-banner-goes=down`);
  await siteFrame(page).hydrated();
  await exhibit.saves();
  await exhibit.saves();

  await exhibit.goes('below');
  await expect(exhibit.news).toHaveCount(0);
  await exhibit.saves();

  await expect(exhibit.news).toHaveText([/^Saved\./]);
});

test('choosing a direction again after emptying it starts over from one banner', async ({page}) => {
  const exhibit = bannerWindowsEdge(page);
  await page.goto(`${address}?demos-banner-goes=down`);
  await siteFrame(page).hydrated();
  await exhibit.saves();
  await exhibit.saves();
  await exhibit.goes('below');

  await exhibit.goes('below');
  await exhibit.saves();

  await expect(exhibit.news).toHaveText([/^Saved\./]);
});

test('with four banners up and “below” chosen, closing the first and pressing Save adds the new banner below the last', async ({page}) => {
  const exhibit = bannerWindowsEdge(page);
  await page.goto(`${address}?demos-banner-goes=down`);
  await siteFrame(page).hydrated();
  for (const _ of [1, 2, 3, 4]) await exhibit.saves();
  await exhibit.dismissesThe('Saved.');

  await exhibit.saves();

  await expect(exhibit.news).toHaveText([/^Copied\./, /^Sent\./, /^Synced\./, /^Saved\./]);
  await expect.poll(exhibit.eachBelowTheOneBefore).toBe(true);
});

test('closing a banner by keyboard moves the focus to the next banner’s ×', async ({page}) => {
  const exhibit = bannerWindowsEdge(page);
  await page.goto(`${address}?demos-banner-goes=down`);
  await siteFrame(page).hydrated();
  await exhibit.saves();
  await exhibit.saves();

  await exhibit.dismissesByKeyboardThe('Saved.');

  await expect(exhibit.dismissOf('Copied.')).toBeFocused();
});

test('a reader who closes one banner with the mouse and the next with Enter sees the focus on the one after', {tag: '@firefox'}, async ({page}) => {
  const exhibit = bannerWindowsEdge(page);
  await page.goto(`${address}?demos-banner-goes=down`);
  await siteFrame(page).hydrated();
  for (const _ of [1, 2, 3]) await exhibit.saves();
  await exhibit.dismissesThe('Saved.');
  await expect(exhibit.dismissOf('Copied.')).toBeFocused();

  await page.keyboard.press('Enter');

  await expect(exhibit.dismissOf('Sent.')).toBeFocused();
  await expect.poll(() => focusRing.shownOn(exhibit.dismissOf('Sent.'))).toBe(true);
});

test('closing the last banner with the mouse leaves the page where the reader scrolled it', async ({page}) => {
  const exhibit = bannerWindowsEdge(page);
  await page.goto(`${address}?demos-banner-goes=down`);
  await siteFrame(page).hydrated();
  await exhibit.saves();
  await exhibit.wheelsThePageDown();
  const scrolled = await scrolling.documentY(page);
  expect(scrolled).toBeGreaterThan(0);

  await exhibit.dismissesThe('Saved.');

  await expect(exhibit.news).toHaveCount(0);
  await scrolling.twoFramesLater(page);
  expect(await scrolling.documentY(page)).toBe(scrolled);
});

test('with “above” chosen, Tab from Save meets the newest banner first, the one the eye meets first', async ({page}) => {
  const exhibit = bannerWindowsEdge(page);
  await page.goto(`${address}?demos-banner-goes=up`);
  await siteFrame(page).hydrated();
  for (const _ of [1, 2, 3]) await exhibit.saves();

  await exhibit.tabsOnFromSave();

  await expect(exhibit.dismissOf('Sent.')).toBeFocused();
  await expect.poll(exhibit.eachBelowTheOneBefore).toBe(true);
});

test('closing the last banner open by keyboard moves the focus to Save', async ({page}) => {
  const exhibit = bannerWindowsEdge(page);
  await page.goto(`${address}?demos-banner-goes=down`);
  await siteFrame(page).hydrated();
  await exhibit.saves();

  await exhibit.dismissesByKeyboardThe('Saved.');

  await expect(exhibit.save).toBeFocused();
});

test('closing the last banner in the list by keyboard moves the focus back to the one before it', async ({page}) => {
  const exhibit = bannerWindowsEdge(page);
  await page.goto(`${address}?demos-banner-goes=down`);
  await siteFrame(page).hydrated();
  await exhibit.saves();
  await exhibit.saves();

  await exhibit.dismissesByKeyboardThe('Copied.');

  await expect(exhibit.dismissOf('Saved.')).toBeFocused();
});

test('closing a banner by keyboard moves the focus past a closed banner to the next open one', async ({page}) => {
  const exhibit = bannerWindowsEdge(page);
  await page.goto(`${address}?demos-banner-goes=down`);
  await siteFrame(page).hydrated();
  for (const _ of [1, 2, 3]) await exhibit.saves();
  await exhibit.dismissesThe('Copied.');

  await exhibit.dismissesByKeyboardThe('Saved.');

  await expect(exhibit.dismissOf('Sent.')).toBeFocused();
});

test('with “to the left” chosen, Tab from Save meets the newest banner first, the one the eye meets first', async ({page}) => {
  const exhibit = bannerWindowsEdge(page);
  await page.goto(`${address}?demos-banner-goes=left`);
  await siteFrame(page).hydrated();
  for (const _ of [1, 2, 3]) await exhibit.saves();

  await exhibit.tabsOnFromSave();

  await expect(exhibit.dismissOf('Sent.')).toBeFocused();
  await expect.poll(exhibit.eachRightOfTheOneBefore).toBe(true);
});

test('with “below” in the address, a banner opened before the page’s script runs is still shown once it runs', async ({page}) => {
  const exhibit = bannerWindowsEdge(page);
  await savesBeforeTheScriptRuns(page);

  await hydration(page).release();
  await siteFrame(page).hydrated();

  await expect(exhibit.news).toHaveText([/^Saved\./]);
});

test('with “below” in the address and a banner opened before the page’s script ran, the next Save adds a second below it', {tag: '@serverRendered'}, async ({page}) => {
  const exhibit = bannerWindowsEdge(page);
  await savesBeforeTheScriptRuns(page);
  await hydration(page).release();
  await siteFrame(page).hydrated();

  await exhibit.saves();

  await expect(exhibit.news).toHaveText([/^Saved\./, /^Copied\./]);
  await expect.poll(exhibit.eachBelowTheOneBefore).toBe(true);
});

test('with one banner up, choosing “below” and pressing Save adds a second banner below the first', async ({page}) => {
  const exhibit = bannerWindowsEdge(page);
  await page.goto(address);
  await siteFrame(page).hydrated();
  await exhibit.saves();
  await exhibit.goes('below');

  await exhibit.saves();

  await expect(exhibit.news).toHaveText([/^Saved\./, /^Copied\./]);
  await expect.poll(exhibit.eachBelowTheOneBefore).toBe(true);
});

test('with two banners up, a press in the gap between them reaches the button beneath', async ({page}) => {
  const exhibit = bannerWindowsEdge(page);
  await page.goto(`${address}?demos-banner-goes=down`);
  await siteFrame(page).hydrated();
  await exhibit.saves();
  await exhibit.saves();

  await exhibit.pressesToTheRightThroughTheGapBetweenTheFirstTwoBanners();

  await expect(exhibit.toTheRight).toHaveAttribute('aria-pressed', 'true');
});
