import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {bannerWindowsEdge, boxOf, hydration, siteFrame} from './__test_support';

const address = 'demos/z-index/lets-build-this-feature/';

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
  await expect.poll(exhibit.centeredInTheWindow).toBe(true);
});

test('with a side set, Save opens the banner in the middle of the window', async ({page}) => {
  await page.emulateMedia({reducedMotion: 'reduce'});
  const exhibit = bannerWindowsEdge(page);
  await page.goto(`${address}?demos-banner-from=left`);
  await siteFrame(page).hydrated();

  await exhibit.saves();

  await expect(exhibit.banner).toBeVisible();
  await expect.poll(exhibit.centeredInTheWindow).toBe(true);
});

test('with the bottom right place chosen, Save lands the banner at the window’s bottom right corner', async ({page}) => {
  const exhibit = bannerWindowsEdge(page);
  await page.goto(address);
  await siteFrame(page).hydrated();

  await exhibit.landsAt('at the bottom right corner');
  await exhibit.saves();

  await expect(exhibit.banner).toBeVisible();
  await expect.poll(exhibit.atTheBottomRight).toBe(true);
});

test('on a phone, a banner landing at the bottom right rests above the tab bar, which would hide it', async ({page}) => {
  await page.setViewportSize({width: 390, height: 844});
  const exhibit = bannerWindowsEdge(page);
  const tabBar = page.getByRole('navigation', {name: 'demos'});
  await page.goto(`${address}?demos-banner-lands=bottom-right`);
  await siteFrame(page).hydrated();

  await exhibit.saves();

  await expect(exhibit.banner).toBeVisible();
  await expect.poll(async () => {
    const {y, height} = await boxOf(exhibit.banner);
    return y + height <= (await boxOf(tabBar)).y;
  }).toBe(true);
});

test('with a place chosen, picking the middle opens the banner in the middle of the window again', async ({page}) => {
  const exhibit = bannerWindowsEdge(page);
  await page.goto(`${address}?demos-banner-lands=bottom-right`);
  await siteFrame(page).hydrated();

  await exhibit.landsAt('in the middle');
  await exhibit.saves();

  await expect(exhibit.banner).toBeVisible();
  await expect.poll(exhibit.centeredInTheWindow).toBe(true);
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
