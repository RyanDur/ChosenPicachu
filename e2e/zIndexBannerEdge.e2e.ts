import {expect, type Locator, type Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {bannerAtTheEdge, pressTab} from './__test_support';

const address = 'demos/z-index/why-a-fixed-banner-still-loses/';

const tabsFromTheLittlePageThrough = async (page: Page, stops: Locator[]): Promise<void> => {
  const banner = bannerAtTheEdge(page);
  await banner.startsAtTheLittlePage();
  for (const stop of stops) {
    await pressTab(page);
    await expect(stop).toBeFocused();
  }
  await expect(banner.buttons).toHaveCount(stops.length);
};

test('moving the banner to the page’s level keeps the step in the address', async ({page}) => {
  const banner = bannerAtTheEdge(page);
  await page.goto(address);

  await banner.stepsTo('2 · Moved to the page');

  await expect(page).toHaveURL(/why-a-fixed-banner-still-loses\/\?demos-banner=moved-to-the-page$/);
});

test('Tab reaches the banner’s dismiss button between Raise a banner and Open while the banner is written in card one', async ({page}) => {
  const banner = bannerAtTheEdge(page);

  await page.goto(address);

  await tabsFromTheLittlePageThrough(page, [banner.raise, banner.dismiss, banner.open]);
});

test('Tab reaches the banner’s dismiss button last once the banner is moved to the page', async ({page}) => {
  const banner = bannerAtTheEdge(page);

  await page.goto(`${address}?demos-banner=moved-to-the-page`);

  await tabsFromTheLittlePageThrough(page, [banner.raise, banner.open, banner.dismiss]);
});

test('where card two meets the banner written in card one, card two is drawn over the banner', async ({page}) => {
  const banner = bannerAtTheEdge(page);

  await page.goto(address);

  await expect.poll(banner.takesAPressWhereCardTwoMeetsTheBanner('card two')).toBe(true);
});

test('where card two meets the banner moved to the page, the banner is drawn over card two', async ({page}) => {
  const banner = bannerAtTheEdge(page);

  await page.goto(`${address}?demos-banner=moved-to-the-page`);

  await expect.poll(banner.takesAPressWhereCardTwoMeetsTheBanner('the banner')).toBe(true);
});

test('a bigger number arriving keeps the step in the address', async ({page}) => {
  const banner = bannerAtTheEdge(page);
  await page.goto(`${address}?demos-banner=moved-to-the-page`);

  await banner.stepsTo('3 · A bigger number arrives');

  await expect(page).toHaveURL(/why-a-fixed-banner-still-loses\/\?demos-banner=a-bigger-number-arrives$/);
});

test('once a bigger number arrives, the help button is drawn over the end of the banner', async ({page}) => {
  const banner = bannerAtTheEdge(page);
  await page.goto(`${address}?demos-banner=moved-to-the-page`);

  await banner.stepsTo('3 · A bigger number arrives');

  await expect.poll(banner.takesAPressAtTheBannersEnd('the help button')).toBe(true);
});

test('stepping back from the bigger number draws the banner whole again', async ({page}) => {
  const banner = bannerAtTheEdge(page);
  await page.goto(`${address}?demos-banner=a-bigger-number-arrives`);
  await expect.poll(banner.takesAPressAtTheBannersEnd('the help button')).toBe(true);

  await banner.stepsTo('2 · Moved to the page');

  await expect.poll(banner.takesAPressAtTheBannersEnd('the banner')).toBe(true);
});

test('Tab reaches the help button after the banner’s dismiss button once a bigger number arrives', async ({page}) => {
  const banner = bannerAtTheEdge(page);

  await page.goto(`${address}?demos-banner=a-bigger-number-arrives`);

  await tabsFromTheLittlePageThrough(page, [banner.raise, banner.open, banner.dismiss, banner.help]);
});
