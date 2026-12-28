import {expect} from '@playwright/test';
import {test} from './__test_support/historyWrites';
import {feedbackOn, siteFrame, wholeOnTop, zIndexTab} from './__test_support';

const buildPage = 'demos/z-index/lets-build-this-feature/';

const lessMotionEntrance = 'If your system asks for less motion, a new banner appears in place, whichever entrance you choose.';

test('the recipe’s entrance step says where the banner starts, and that a new banner appears in place once the reader asks for less motion', async ({page}) => {
  await page.emulateMedia({reducedMotion: 'no-preference'});
  await page.goto(`${buildPage}?demos-enter=right`);
  await zIndexTab(page).opensTheStory('The user can have multiple banners');
  const says = zIndexTab(page).startingPlaceIn('The user can have multiple banners');
  await says.scrollIntoViewIfNeeded();

  await expect(says).toContainText('Here the banner starts a full window’s width to the right of its place.', {useInnerText: true});
  await expect(says).not.toContainText(lessMotionEntrance, {useInnerText: true});

  await page.emulateMedia({reducedMotion: 'reduce'});

  await expect(says).toContainText(lessMotionEntrance, {useInnerText: true});
  await expect(says).not.toContainText('Here the banner starts', {useInnerText: true});
});

test('on a sideways phone, the site’s banners, first shown while the site menu is open, go whole over the menu, and the menu stays open', {tag: '@iPhone'}, async ({page}) => {
  await page.setViewportSize({width: 844, height: 390});
  await page.goto(buildPage);
  await siteFrame(page).hydrated();
  const banners = zIndexTab(page);
  await siteFrame(page).menu.tap();
  await expect(siteFrame(page).nav).toBeVisible();

  await banners.raiser.press('Enter');

  await expect(banners.newestBanner()).toBeVisible();
  await expect(siteFrame(page).nav).toBeVisible();
  await expect.poll(() => wholeOnTop(banners.newestBanner())).toBe(true);
});

test('a site banner waits out the open Feedback dialog, which stays open, and shows again once it closes', async ({page}) => {
  await page.goto(buildPage);
  await siteFrame(page).hydrated();
  const banners = zIndexTab(page);
  const feedback = feedbackOn(page);
  await banners.raisesABanner();
  await expect(banners.newestBanner()).toBeVisible();

  await feedback.open.click();

  await expect(feedback.dialog).toBeVisible();
  await expect(banners.newestBanner()).toBeHidden();

  await page.keyboard.press('Escape');

  await expect(feedback.dialog).toBeHidden();
  await expect(banners.newestBanner()).toBeVisible();
});

test('a site banner dismissed just before the Feedback dialog opens is gone once it closes, and another can be raised', async ({page}) => {
  await page.goto(buildPage);
  await siteFrame(page).hydrated();
  const banners = zIndexTab(page);
  const feedback = feedbackOn(page);
  await banners.raisesABanner();
  await expect(banners.newestBanner()).toBeVisible();

  await banners.dismissesTheNewest();
  await feedback.open.click();
  await expect(feedback.dialog).toBeVisible();
  await page.keyboard.press('Escape');

  await expect(feedback.dialog).toBeHidden();
  await expect(banners.banners).toHaveCount(0);
  await banners.raisesABanner();
  await expect(banners.banners).toHaveCount(1);
  await expect(banners.newestBanner()).toBeVisible();
});

test('a reader who dismisses one of two site banners is left with the other', async ({page}) => {
  await page.goto(buildPage);
  const banners = zIndexTab(page);
  await banners.raisesABanner();
  await banners.raisesABanner();
  await expect(banners.banners).toHaveCount(2);
  const kept = await banners.newestBanner().textContent();

  await banners.dismissesTheOldest();

  await expect(banners.banners).toHaveCount(1);
  await expect(banners.newestBanner()).toHaveText(kept ?? '');
});

test('in a stack that grows sideways, a dismissed banner leaves', async ({page}) => {
  await page.goto(`${buildPage}?demos-stack=left`);
  const banners = zIndexTab(page);
  await banners.raisesABanner();
  await expect(banners.banners).toHaveCount(1);

  await banners.dismissesTheNewest();

  await expect(banners.banners).toHaveCount(0);
});
