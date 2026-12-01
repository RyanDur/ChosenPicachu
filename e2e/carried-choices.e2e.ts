import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {galleryPage, siteFrame} from './__test_support';

test('a build chosen on the tables tab travels to the gallery and back, and the demos open on their own first tab', async ({page}) => {
  await page.goto('demos/tables/?demos-world=vanilla');
  const site = siteFrame(page);
  await site.hydrated();

  await site.nav.getByRole('link', {name: 'Gallery', exact: true}).click();

  await expect(page).toHaveURL(/\/gallery\/\?demos-world=vanilla&page=1&size=8&gallery-tab=aic$/);

  await site.nav.getByRole('link', {name: 'Demos', exact: true}).click();

  await expect(page.getByRole('heading', {level: 1, name: 'Demos Accordions'})).toBeVisible();

  await page.getByRole('navigation', {name: 'demos', exact: true}).getByRole('link', {name: 'Tables', exact: true}).click();

  await expect(page).toHaveURL(/\/demos\/tables\/\?demos-world=vanilla&page=1&size=8&gallery-tab=aic$/);
  await expect(page.getByRole('heading', {level: 1, name: 'Demos Tables'})).toBeVisible();
});

test('the rail’s users link on a page opened with a build chosen carries that build, for a reader who opens it in a new tab', async ({page}) => {
  await page.goto('demos/tables/?demos-world=vanilla');
  const site = siteFrame(page);
  await site.hydrated();

  await expect(site.nav.getByRole('link', {name: 'Users', exact: true})).toHaveAttribute('href', /\/users\/\?demos-world=vanilla$/);
});

test('a gallery link saved with the old name for its museum opens as it was saved, with the new name', async ({page}) => {
  const gallery = galleryPage(page);
  await gallery.answerEveryWallFromTheRecording();

  await page.goto('gallery/?tab=vam&page=2');

  await expect(page).toHaveURL(/\/gallery\/\?gallery-tab=vam&page=2$/);
  await expect(gallery.count).toHaveText(/^Page 2 of /);
});
