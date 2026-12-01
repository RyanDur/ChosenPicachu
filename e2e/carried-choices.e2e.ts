import {expect, Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {galleryPage, hydration, partFoot, pillSwitch, siteFrame} from './__test_support';

test('a build chosen on the tables tab travels to the gallery and back, and the demos open on the tables tab the reader left', async ({page}) => {
  await page.goto('demos/tables/?demos-world=vanilla');
  const site = siteFrame(page);
  await site.hydrated();

  await site.nav.getByRole('link', {name: 'Gallery', exact: true}).click();

  await expect(page).toHaveURL(/\/gallery\/\?demos-world=vanilla&demos-place=tables&gallery-page=1&gallery-size=8&gallery-tab=aic$/);

  await site.nav.getByRole('link', {name: 'Demos', exact: true}).click();

  await expect(page).toHaveURL(/\/demos\/tables\/\?demos-world=vanilla&gallery-page=1&gallery-size=8&gallery-tab=aic$/);
  await expect(page.getByRole('heading', {level: 1, name: 'Demos Tables'})).toBeVisible();
});

test('the rail’s users link on a page opened with a build chosen carries that build, for a reader who opens it in a new tab', async ({page}) => {
  await page.goto('demos/tables/?demos-world=vanilla');
  const site = siteFrame(page);
  await site.hydrated();

  await expect(site.nav.getByRole('link', {name: 'Users', exact: true})).toHaveAttribute('href', /\/users\/\?demos-world=vanilla&demos-place=tables$/);
});

test('a gallery link saved with the old name for its museum opens as it was saved, with the new name', async ({page}) => {
  const gallery = galleryPage(page);
  await gallery.answerEveryWallFromTheRecording();

  await page.goto('gallery/?tab=vam&page=2');

  await expect(page).toHaveURL(/\/gallery\/\?gallery-tab=vam&gallery-page=2$/);
  await expect(gallery.count).toHaveText(/^Page 2 of /);
});

test('the rail on a page opened from a link saved with an old name carries the new name from the moment the script runs', async ({page}) => {
  const saved = 'demos/tables/?world=vanilla';
  const script = hydration(page);
  await script.holdBack(saved);
  await page.goto(saved);
  const site = siteFrame(page);
  await site.listenToTheRailLink('Users');
  await site.listenToTheRailLink('Gallery');

  await script.release();

  await expect(page).toHaveURL(/\/demos\/tables\/\?demos-world=vanilla$/);
  await expect(site.nav.getByRole('link', {name: 'Users', exact: true, includeHidden: true}))
    .toHaveAttribute('href', /\/users\/\?demos-world=vanilla&demos-place=tables$/);
  const said = [...await site.whatTheRailLinkSaid('Users'), ...await site.whatTheRailLinkSaid('Gallery')];
  expect(said.filter(href => String(href).includes('demos-world=vanilla'))).toHaveLength(2);
  expect(said.filter(href => /[?&]world=/.test(String(href)))).toEqual([]);
});

const toTheTablesFromTheRail = async (page: Page): Promise<void> => {
  await siteFrame(page).railLink('Demos').click();
  await page.getByRole('navigation', {name: 'demos', exact: true}).getByRole('link', {name: 'Tables', exact: true}).click();
};

test('a reader who chose the vanilla build and opens a door on the home page finds the demos holding that build', async ({page}) => {
  await page.goto('?demos-world=vanilla');
  await siteFrame(page).hydrated();

  await page.getByRole('main').getByRole('link', {name: 'Read the Record', exact: true}).click();
  await toTheTablesFromTheRail(page);

  await expect(page).toHaveURL(/\/demos\/tables\/\?demos-world=vanilla$/);
});

test('a reader who chose the vanilla build on a tables part and follows Next finds the next part on that build', async ({page}) => {
  await page.goto('demos/tables/menu/?demos-world=vanilla');
  await siteFrame(page).hydrated();

  await partFoot(page).links().filter({hasText: /^Next: /}).click();

  await expect(page).toHaveURL(/\/demos\/tables\/resize\/\?demos-world=vanilla$/);
  await expect.poll(() => pillSwitch(page, 'world').chosen()).toBe('Vanilla');
});

test('a reader who chose the vanilla build and follows a link within the Record finds the demos holding that build', async ({page}) => {
  await page.goto('record/?demos-world=vanilla');
  await siteFrame(page).hydrated();

  await page.getByRole('region', {name: 'The concert'}).getByRole('link', {name: 'the 1996 moment', exact: true}).click();
  await toTheTablesFromTheRail(page);

  await expect(page).toHaveURL(/\/demos\/tables\/\?demos-world=vanilla$/);
});
