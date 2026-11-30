import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {bannerWindowsEdge} from './__test_support';

const address = 'demos/z-index/lets-build-this-feature/';

test('the banner starts closed', async ({page}) => {
  const exhibit = bannerWindowsEdge(page);

  await page.goto(address);

  await expect(exhibit.banner).toBeHidden();
});

test('with nothing set, Save opens the banner in the middle of the window', async ({page}) => {
  const exhibit = bannerWindowsEdge(page);
  await page.goto(address);

  await exhibit.saves();

  await expect(exhibit.banner).toBeVisible();
  await expect.poll(exhibit.centeredInTheWindow).toBe(true);
});

test('a banner set to come from the top slides in as Save opens it', async ({page}) => {
  await page.emulateMedia({reducedMotion: 'no-preference'});
  const exhibit = bannerWindowsEdge(page);
  await page.goto(`${address}?banner-from=top`);

  await exhibit.saves();

  expect(await exhibit.slides()).toBe(true);
});

test('for a reader who asks for less motion, a banner set to come from the top opens in place', async ({page}) => {
  await page.emulateMedia({reducedMotion: 'reduce'});
  const exhibit = bannerWindowsEdge(page);
  await page.goto(`${address}?banner-from=top`);

  await exhibit.saves();

  await expect(exhibit.banner).toBeVisible();
  expect(await exhibit.slides()).toBe(false);
});

test('the banner stays open through a press elsewhere on the little page', async ({page}) => {
  const exhibit = bannerWindowsEdge(page);
  await page.goto(address);
  await exhibit.saves();

  await exhibit.pressesTheLittlePage();

  await expect(exhibit.banner).toBeVisible();
});

test('the banner closes when its × is pressed', async ({page}) => {
  const exhibit = bannerWindowsEdge(page);
  await page.goto(address);
  await exhibit.saves();

  await exhibit.dismisses();

  await expect(exhibit.banner).toBeHidden();
});
