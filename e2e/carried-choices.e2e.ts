import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {galleryPage, siteFrame} from './__test_support';

test('a gallery link saved with the old name for its museum opens as it was saved, with the new name', async ({page}) => {
  const gallery = galleryPage(page);
  await gallery.answerEveryWallFromTheRecording();

  await page.goto('gallery/?tab=vam&page=2');

  await expect(page).toHaveURL(/\/gallery\/\?gallery-tab=vam&page=2$/);
  await expect(gallery.count).toHaveText(/^Page 2 of /);
});
