import {expect, type Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {galleryPage, piecePage, siteFrame, usersPage} from './__test_support';

test('every museum tab the gallery offers hangs art from its museum', async ({page}) => {
  const gallery = galleryPage(page);
  await page.goto('gallery?gallery-page=1&gallery-size=8');
  await expect(gallery.firstMuseumTab).toBeVisible({timeout: 30_000});

  const offered = await gallery.museumTabs.count();
  expect(offered).toBeGreaterThan(0);
  for (let place = 1; place <= offered; place += 1) {
    await gallery.museumTab(place).click();

    await expect(gallery.wall).toHaveCount(8, {timeout: 30_000});
    await expect(gallery.emptyWall).toHaveCount(0);
    await expect(gallery.firstPiece).not.toBeEmpty();
  }
});

test('the V&A wall hangs its art', async ({page}) => {
  const gallery = galleryPage(page);
  await page.goto('gallery?gallery-page=1&gallery-size=8&gallery-tab=vam');

  await expect(gallery.firstPainting).toBeVisible({timeout: 30_000});
});

test('a piece on the V&A wall opens into its own page', async ({page}) => {
  const gallery = galleryPage(page);
  await page.goto('gallery?gallery-page=1&gallery-size=8&gallery-tab=vam');
  await expect(gallery.firstPainting).toBeVisible({timeout: 30_000});

  await gallery.firstPainting.click();

  await expect(page).toHaveURL(/gallery\/[A-Za-z]*\d+/);
  await expect(piecePage(page).piece).toHaveCount(1, {timeout: 30_000});
});

test('a search still hangs art', async ({page}) => {
  const gallery = galleryPage(page);
  await page.goto('gallery?gallery-page=1&gallery-size=8&gallery-search=monet');

  await expect(gallery.wall).toHaveCount(8, {timeout: 30_000});
  await expect(gallery.emptyWall).toHaveCount(0);
});

test('a search typed into the box lands in the address and the wall stays hung', async ({page}) => {
  const gallery = galleryPage(page);
  await page.goto('gallery?gallery-page=1&gallery-size=8');
  await expect(gallery.wall).toHaveCount(8, {timeout: 30_000});

  await gallery.searchFor('monet');

  await expect(page).toHaveURL(/gallery-search=monet/);
  await expect(gallery.wall).toHaveCount(8, {timeout: 30_000});
});

test('a piece page names the artwork it shows', async ({page}) => {
  await page.goto('gallery/O9138?gallery-tab=vam');

  await expect(siteFrame(page).header).toContainText('Great Bed of Ware', {timeout: 30_000});
});

test('the users page opens with somewhere to add a person and the people already there', async ({page}) => {
  await page.goto('users');

  await expect(usersPage(page).firstName).toBeVisible({timeout: 15_000});
  await expect(usersPage(page).people).toBeVisible();
});

const arrivesDirectly = async (page: Page, entry: string): Promise<void> => {
  const response = await page.goto(entry);

  expect(response?.status()).toBe(200);
  await expect(siteFrame(page).readyPart('navigation')).toBeVisible({timeout: 30_000});
};

test('arriving directly at users is a real 200, not a fallback', ({page}) => arrivesDirectly(page, 'users'));

test('arriving directly at demos is a real 200, not a fallback', ({page}) => arrivesDirectly(page, 'demos'));

test('arriving directly at games is a real 200, not a fallback', ({page}) => arrivesDirectly(page, 'games'));

test('arriving directly at gallery is a real 200, not a fallback', ({page}) => arrivesDirectly(page, 'gallery'));
