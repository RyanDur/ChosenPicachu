import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {fixedBannerExhibit} from './__test_support';

const address = 'demos/z-index/why-a-fixed-banner-still-loses/';

test('where card two meets the banner written in card one, card two is drawn over the banner', async ({page}) => {
  const banner = fixedBannerExhibit(page);

  await page.goto(address);

  await expect.poll(banner.takesPressAtCardTwoOverlap('card two')).toBe(true);
});

test('where card two meets the banner moved to the page, the banner is drawn over card two', async ({page}) => {
  const banner = fixedBannerExhibit(page);

  await page.goto(`${address}?demos-banner=moved-to-the-page`);

  await expect.poll(banner.takesPressAtCardTwoOverlap('the banner')).toBe(true);
});

test('once a bigger number arrives, the help button is drawn over the end of the banner', async ({page}) => {
  const banner = fixedBannerExhibit(page);
  await page.goto(`${address}?demos-banner=moved-to-the-page`);

  await banner.stepsTo('3 · A bigger number arrives');

  await expect.poll(banner.takesPressAtBannersEnd('the help button')).toBe(true);
});
