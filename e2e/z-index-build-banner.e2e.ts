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
