import {setTimeout} from 'node:timers/promises';
import {type Locator, type Page, expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {clickWhereItIs, documentScrollY, siteFrame, zIndexTab} from './__test_support';

const settledScrollY = async (page: Page): Promise<number> => {
  let last = Number.NaN;
  await expect.poll(async () => {
    const now = await documentScrollY(page);
    const still = now === last;
    last = now;
    return still;
  }, {message: 'the page to stop scrolling'}).toBe(true);
  return last;
};

// Firefox restores a fractional scroll as much as a pixel and a fifth from where the reader left it, on a phone and on
// a desk
const theSamePlace = 2;

const backAndForwardReturnTheReader = async (
  page: Page, otherTab: string, arrivedOnTheOtherTab: Locator
): Promise<void> => {
  const theSlices = page.getByRole('heading', {level: 2, name: 'Slice the design into stories'});
  await page.goto('demos/tables/#station-6');
  await expect(page).toHaveURL(/\/demos\/tables\/the-slices\/#the-slices-heading$/);
  await expect(theSlices).toBeInViewport();
  const atTheTutorial = await settledScrollY(page);
  await clickWhereItIs(page, page.getByRole('navigation', {name: 'demos'}).getByRole('link', {name: otherTab}));
  await expect(arrivedOnTheOtherTab).toBeAttached();
  const onTheOtherTab = await settledScrollY(page);

  await page.goBack();

  await expect(theSlices).toBeAttached();
  await expect.poll(async () => Math.abs(await documentScrollY(page) - atTheTutorial))
    .toBeLessThanOrEqual(theSamePlace);

  await page.goForward();

  await expect(arrivedOnTheOtherTab).toBeAttached();
  await expect.poll(async () => Math.abs(await documentScrollY(page) - onTheOtherTab))
    .toBeLessThanOrEqual(theSamePlace);
};

test.describe('a phone', {tag: '@iPhone'}, () => {
  test('Back to a tutorial from another tab, and Forward again, return the reader to where they were', ({page}) =>
    backAndForwardReturnTheReader(page, 'Previous tab: Charts', page.getByRole('heading', {name: 'Demos Charts'})));
});

test.describe('a desk', {tag: '@desktop'}, () => {
  test('Back to a tutorial from another tab, and Forward again, return the reader to where they were', ({page}) =>
    backAndForwardReturnTheReader(page, 'Z-index', zIndexTab(page).partLink('Why Third is on top')));
});

test('a page opened by its address after another opens at its top, not where the reader left the other', async ({page}) => {
  await page.goto('record/');
  await siteFrame(page).hydrated();
  await page.mouse.wheel(0, 3000);
  await expect.poll(() => documentScrollY(page)).toBeGreaterThan(300);

  await page.goto('demos/tables/');
  await siteFrame(page).hydrated();

  expect(await documentScrollY(page)).toBe(0);
});

test('Back into a page that had to load again returns the reader to where they were, not where they were on another page', async ({page}) => {
  // a page that listens for unload is left out of the browser's back-forward cache, so Back loads it again
  await page.addInitScript(() => addEventListener('unload', () => undefined));
  await page.goto('record/');
  await siteFrame(page).hydrated();
  await page.mouse.wheel(0, 3000);
  await expect.poll(() => documentScrollY(page)).toBeGreaterThan(300);
  const onTheRecord = await settledScrollY(page);
  await clickWhereItIs(page, page.getByRole('navigation', {name: 'site'}).getByRole('link', {name: 'Practice'}));
  await expect(page).toHaveURL(/practice\//);
  await page.goto('demos/tables/');
  await siteFrame(page).hydrated();
  await page.mouse.wheel(0, 1200);
  await expect.poll(() => documentScrollY(page)).toBeGreaterThan(300);
  await page.goBack();
  await siteFrame(page).hydrated();

  await page.goBack();

  await expect(page).toHaveURL(/record\/$/);
  await expect.poll(async () => Math.abs(await documentScrollY(page) - onTheRecord)).toBeLessThanOrEqual(theSamePlace);
});

const reloadReturnsTheReader = async (
  page: Page, beforeTheReload: () => Promise<unknown> = async () => undefined
): Promise<void> => {
  await page.goto('record/');
  await siteFrame(page).hydrated();
  await page.mouse.wheel(0, 3000);
  await expect.poll(() => documentScrollY(page)).toBeGreaterThan(300);
  const where = await settledScrollY(page);
  await beforeTheReload();

  // Playwright's reload in Firefox opens the address anew rather than reloading the entry the reader is on
  await Promise.all([page.waitForEvent('load'), page.evaluate(() => location.reload())]);
  await siteFrame(page).hydrated();

  await expect.poll(() => documentScrollY(page)).toBe(where);
};

test('a reload returns the reader to where they were on the page', ({page}) => reloadReturnsTheReader(page));

// the page does nothing until its style sheet is in, so only time can say the sheet was late
test('a reload whose style sheet arrives late returns the reader to where they were on the page', ({page}) =>
  reloadReturnsTheReader(page, () => page.route('**/*.css', async route => {
    await setTimeout(1000);
    await route.continue();
  })));

const opensAtTheSlideInStep = async (page: Page): Promise<void> => {
  await page.goto('demos/z-index/lets-build-this-feature/#step-slide-in');
  const story = page.getByRole('group', {name: 'The user can have multiple banners'});
  const step = story.getByRole('listitem').filter({has: page.getByRole('heading', {name: 'Slide in from off screen'})});

  await expect(step.first()).toBeFocused();
  await expect(story).toHaveAttribute('open');
  await expect(page).toHaveURL(/\/lets-build-this-feature\/#step-slide-in$/);
};

test('a shared link to a step inside a closed story opens with the story open and the step focused', ({page}) => opensAtTheSlideInStep(page));

test('a shared link to a step inside a closed story opens with the story open and the step focused, with motion allowed', async ({page}) => {
  await page.emulateMedia({reducedMotion: 'no-preference'});

  await opensAtTheSlideInStep(page);
});
