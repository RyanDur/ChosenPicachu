import {type Locator, type Page, expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {demosPage, hydration, scrolling, siteFrame, tablesDemo, wheel, zIndexTab} from './__test_support';

const backAndForwardReturnTheReader = async (
  page: Page, otherTab: string, arrivedOnTheOtherTab: Locator
): Promise<void> => {
  const theSlices = tablesDemo(page).tutorials.title('Slice the design into stories');
  await page.goto('demos/tables/#station-6');
  await expect(page).toHaveURL(/\/demos\/tables\/the-slices\/#the-slices-heading$/);
  await expect(theSlices).toBeInViewport();
  const atTheTutorial = await scrolling.documentAtRest(page);
  await scrolling.clickWhereItIs(page, demosPage(page).tab(otherTab));
  await expect(arrivedOnTheOtherTab).toBeAttached();
  const onTheOtherTab = await scrolling.documentAtRest(page);

  await page.goBack();

  await expect(theSlices).toBeAttached();
  await expect.poll(() => scrolling.documentY(page)).toBe(atTheTutorial);

  await page.goForward();

  await expect(arrivedOnTheOtherTab).toBeAttached();
  await expect.poll(() => scrolling.documentY(page)).toBe(onTheOtherTab);
};

test.describe('a phone', {tag: '@iPhone'}, () => {
  test('Back to a tutorial from another tab, and Forward again, return the reader to where they were', ({page}) =>
    backAndForwardReturnTheReader(page, 'Previous tab: Charts', demosPage(page).titleOf('Charts')));
});

test.describe('a desk', {tag: '@desktop'}, () => {
  test('Back to a tutorial from another tab, and Forward again, return the reader to where they were', ({page}) =>
    backAndForwardReturnTheReader(page, 'Z-index', zIndexTab(page).partLink('Why Third is on top')));
});

test('a page opened by its address after another opens at its top, not where the reader left the other', async ({page}) => {
  await page.goto('record/');
  await siteFrame(page).hydrated();
  expect(await wheel.documentDown(page, 3000)).toBeGreaterThan(300);

  await page.goto('demos/tables/');
  await siteFrame(page).hydrated();

  expect(await scrolling.documentY(page)).toBe(0);
});

test('a page opened by its address again opens at its top, not where the reader left it', async ({page}) => {
  await page.goto('record/');
  await siteFrame(page).hydrated();
  expect(await wheel.documentDown(page, 3000)).toBeGreaterThan(300);
  await page.goto('demos/tables/');
  await siteFrame(page).hydrated();

  await page.goto('record/');
  await siteFrame(page).hydrated();

  expect(await scrolling.documentAtRest(page)).toBe(0);
});

test('Back into a page that had to load again returns the reader to where they were, not where they were on another page', async ({page}) => {
  // a page that listens for unload is left out of the browser's back-forward cache, so Back loads it again
  await page.addInitScript(() => addEventListener('unload', () => undefined));
  await page.goto('record/');
  await siteFrame(page).hydrated();
  const onTheRecord = await wheel.documentDown(page, 3000);
  expect(onTheRecord).toBeGreaterThan(300);
  await scrolling.clickWhereItIs(page, siteFrame(page).railLink('Practice'));
  await expect(page).toHaveURL(/practice\//);
  await page.goto('demos/tables/');
  await siteFrame(page).hydrated();
  expect(await wheel.documentDown(page, 1200)).toBeGreaterThan(300);
  await page.goBack();
  await siteFrame(page).hydrated();

  await page.goBack();

  await expect(page).toHaveURL(/record\/$/);
  await expect.poll(() => scrolling.documentY(page)).toBe(onTheRecord);
});

const reloadReturnsTheReader = async (
  page: Page, beforeTheReload: () => Promise<void> = async () => undefined
): Promise<void> => {
  await page.goto('record/');
  await siteFrame(page).hydrated();
  await wheel.documentDown(page, 3000);
  const where = await scrolling.whereTheReaderStaysAMoment(page);
  expect(where).toBeGreaterThan(300);
  await beforeTheReload();

  await page.reload();
  await siteFrame(page).hydrated();

  await expect.poll(() => scrolling.documentY(page)).toBe(where);
};

test('a reload returns the reader to where they were on the page', {tag: '@webkit'}, ({page}) => reloadReturnsTheReader(page));

test('a reload whose style sheet arrives late returns the reader to where they were on the page', {tag: '@webkit'}, ({page}) =>
  reloadReturnsTheReader(page, siteFrame(page).styleSheetArrivesLate));

const scrolledPartwayDownUsers = async (page: Page): Promise<number> => {
  await page.goto('users/');
  await siteFrame(page).hydrated();
  await wheel.documentDown(page, 300);
  const where = await scrolling.whereTheReaderStaysAMoment(page);
  expect(where).toBeGreaterThan(0);
  return where;
};

test('a reload of Users returns the reader to where they were', {tag: '@webkit'}, async ({page}) => {
  const where = await scrolledPartwayDownUsers(page);

  await page.reload();
  await siteFrame(page).hydrated();

  await expect.poll(() => scrolling.documentY(page)).toBe(where);
});

test('a reload of Users that loads after it hydrates returns the reader to where they were', {tag: '@webkit'}, async ({page}) => {
  const where = await scrolledPartwayDownUsers(page);
  const pageLoads = await siteFrame(page).loadsOnceAsked();

  await page.reload({waitUntil: 'commit'});
  await siteFrame(page).hydrated();
  pageLoads();
  await page.waitForLoadState('load');

  await expect.poll(() => scrolling.documentY(page)).toBe(where);
});

test('a reader who scrolls a reloaded page before its script arrives stays where they scrolled to', {tag: ['@firefox', '@webkit']}, async ({page}) => {
  const script = hydration(page);
  await script.holdBack('record/');
  await page.goto('record/');
  await script.release();
  await siteFrame(page).hydrated();
  await wheel.documentDown(page, 500);

  await page.reload();
  const where = await wheel.documentDown(page, 900);
  await script.release();
  await siteFrame(page).hydrated();

  expect(await scrolling.documentAtRest(page)).toBe(where);
});

// WebKit saves the place some time after a scroll ends, so a reload this soon can find none in it, whatever we do
test('a reload of a page the router saved no place for leaves the reader where the browser put them', {tag: '@firefox'}, async ({page}) => {
  await page.setViewportSize({width: 390, height: 500});
  const script = hydration(page);
  await script.holdBack('games/');
  await page.goto('games/');
  const where = await wheel.documentDown(page, 600);
  expect(where).toBeGreaterThan(0);

  await page.reload();
  await expect.poll(() => scrolling.documentY(page)).toBe(where);
  await script.release();
  await siteFrame(page).hydrated();

  expect(await scrolling.documentAtRest(page)).toBe(where);
});

test('a reader who scrolls a reloaded page before it has loaded stays where they scrolled to', {tag: '@webkit'}, async ({page}) => {
  await page.goto('record/');
  await siteFrame(page).hydrated();
  await wheel.documentDown(page, 3000);
  expect(await scrolling.whereTheReaderStaysAMoment(page)).toBeGreaterThan(300);
  const pageLoads = await siteFrame(page).loadsOnceAsked();

  await page.reload({waitUntil: 'commit'});
  await siteFrame(page).hydrated();
  const where = await wheel.documentDown(page, 100);
  pageLoads();
  await page.waitForLoadState('load');

  expect(await scrolling.documentAtRest(page)).toBe(where);
});

test('a link pressed before a reloaded page has loaded opens the next page at its top', {tag: '@webkit'}, async ({page}) => {
  await page.goto('record/');
  await siteFrame(page).hydrated();
  await wheel.documentDown(page, 3000);
  expect(await scrolling.whereTheReaderStaysAMoment(page)).toBeGreaterThan(300);
  const pageLoads = await siteFrame(page).loadsOnceAsked();
  await page.reload({waitUntil: 'commit'});
  await siteFrame(page).hydrated();

  await scrolling.clickWhereItIs(page, siteFrame(page).railLink('Practice'));
  await expect(page).toHaveURL(/practice\//);
  pageLoads();
  await page.waitForLoadState('load');

  expect(await scrolling.documentAtRest(page)).toBe(0);
});

test('Back to a page left before it had loaded returns the reader to where they were', {tag: '@webkit'}, async ({page}) => {
  const pageLoads = await siteFrame(page).loadsOnceAsked();
  await page.goto('record/', {waitUntil: 'commit'});
  await siteFrame(page).hydrated();
  const where = await wheel.documentDown(page, 3000);
  expect(where).toBeGreaterThan(300);
  await scrolling.clickWhereItIs(page, siteFrame(page).railLink('Practice'));
  await expect(page).toHaveURL(/practice\//);

  await page.goBack({waitUntil: 'commit'});
  await expect(page).toHaveURL(/record\//);
  pageLoads();
  await page.waitForLoadState('load');

  expect(await scrolling.documentAtRest(page)).toBe(where);
});

const opensAtTheSlideInStep = async (page: Page): Promise<void> => {
  await page.goto('demos/z-index/lets-build-this-feature/#step-slide-in');
  const story = 'The user can have multiple banners';

  await expect(zIndexTab(page).stepIn(story, 'Slide in from off screen')).toBeFocused();
  await expect(zIndexTab(page).storyNamed(story)).toHaveAttribute('open');
  await expect(page).toHaveURL(/\/lets-build-this-feature\/#step-slide-in$/);
};

test('a shared link to a step inside a closed story opens with the story open and the step focused', ({page}) => opensAtTheSlideInStep(page));

test('a shared link to a step inside a closed story opens with the story open and the step focused, with motion allowed', async ({page}) => {
  await page.emulateMedia({reducedMotion: 'no-preference'});

  await opensAtTheSlideInStep(page);
});
