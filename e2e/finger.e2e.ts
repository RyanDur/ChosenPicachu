import {Page, expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {accordions, finger, galleryPage, recordPage, siteFrame, topLayerExhibit, zIndexTab} from './__test_support';

const opensEveryFoldOnTheRecord = async (page: Page): Promise<void> => {
  await page.goto('record/');
  const record = recordPage(page);
  await expect(record.timelineStory(1)).toBeVisible();
  await expect(record.researchFold).toBeVisible();

  expect(await finger.foldsLeftShut(page, [...await record.everyTimelineStory(), record.researchFold]))
    .toEqual([]);
};

const opensTheGallerySettings = async (page: Page): Promise<void> => {
  const gallery = galleryPage(page);
  await page.goto('gallery/?gallery-tab=vam');
  await expect(gallery.settings).toBeVisible();

  await finger.tapTheWordsOf(page, gallery.settings);

  await expect(gallery.sheet).toBeVisible();
};

test.describe('a reader on a phone held upright', {tag: '@iPhone'}, () => {
  test('opens a page from a finger that lands just off a link in the nav', async ({page}) => {
    await page.goto('');
    await siteFrame(page).hydrated();
    await siteFrame(page).menu.tap();

    await finger.tap(page, siteFrame(page).railLink('Users'));

    await expect(page).toHaveURL(/users/);
  });

  test('opens every fold on the record from a finger that lands just off its bar', ({page}) => opensEveryFoldOnTheRecord(page));

  test('opens the gallery settings from a finger that lands just off their tile', ({page}) => opensTheGallerySettings(page));

  test('opens cinder, in the accordion in HTML alone, from a finger that lands just off its name', async ({page}) => {
    await page.goto('demos/accordions/');
    const cinder = accordions.tab(page).htmlAloneFold('cinder');
    await expect(accordions.nameOn(cinder.whole)).toBeVisible();

    await finger.tap(page, accordions.nameOn(cinder.whole));

    await expect.poll(cinder.isOpen).toBe(true);
  });

  test('sorts from the menu in the top layer from a finger that lands just off its button, then its choice', async ({page}) => {
    await page.goto('demos/z-index/why-the-popover-wins/');
    await siteFrame(page).hydrated();
    const menu = topLayerExhibit(page);

    await test.step('its button', async () => {
      await finger.tap(page, menu.sortBy);
      await expect(menu.list).toBeVisible();
    });

    await test.step('its choice', async () => {
      await finger.tap(page, menu.newest);
      await expect(menu.list).toBeHidden();
    });
  });

  test('gives card one its z-index 9999 from a finger that lands just off the words', async ({page}) => {
    await page.goto('demos/z-index/why-the-popover-wins/');
    await siteFrame(page).hydrated();
    const menu = topLayerExhibit(page);

    await finger.tap(page, menu.nineThousandWords);

    await expect(menu.nineThousand).toBeChecked();
  });

  test('raises a banner and closes it, each from a finger that lands just off', async ({page}) => {
    await page.goto('demos/z-index/lets-build-this-feature/');
    await siteFrame(page).hydrated();
    const banners = zIndexTab(page);

    await test.step('raised', async () => {
      await finger.tap(page, banners.raiser);
      await expect(banners.dismissals).toBeVisible();
    });

    await test.step('closed', async () => {
      await finger.tap(page, banners.dismissals);
      await expect(banners.dismissals).toHaveCount(0);
    });
  });
});
