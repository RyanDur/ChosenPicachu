import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {galleryPage, paintWait, piecePage, documentScroll, siteFrame, clickInPlace} from './__test_support';

test('a reader finds a piece they like in the Gallery, and comes back to the page they were on', {tag: ['@iPhone', '@desktop', '@firefox', '@webkit', '@serverRendered']}, async ({page}) => {
  const site = siteFrame(page);
  const gallery = galleryPage(page);
  const {piece, pictureNamed} = piecePage(page);
  await gallery.hangsASundayInTheArtInstitute();
  await gallery.namesEachWorkForWhatWasAsked();
  await page.goto('');
  await site.hydrated();

  await test.step('chooses Gallery from the site’s pages', async () => {
    await site.bringsUpThePages();
    await site.railLink('Gallery').click();

    await expect(page).toHaveURL(/\/gallery\//);
    await expect(site.title).toHaveText('Gallery');
    await expect(gallery.firstPiece).toHaveAccessibleName('A Sunday on La Grande Jatte — 1884');
  });

  await test.step('chooses the Victoria and Albert, whose works hang on the wall', async () => {
    await gallery.openSettings();
    await gallery.choosesMuseum('The Victoria and Albert Museum');

    await expect(page).toHaveURL(/[?&]gallery-tab=vam(&|$)/);
    await expect(gallery.firstPiece).toHaveAccessibleName('everything, page 1, work 1');
    await expect(gallery.pageNumber).toBeVisible();
    await expect(gallery.pageSize).toBeVisible();
  });

  await test.step('searches for lilies, and goes back to the wall', async () => {
    await gallery.searchField.fill('lilies');
    await gallery.searchField.press('Enter');
    await expect(page).toHaveURL(/[?&]gallery-search=lilies(&|$)/);
    await gallery.leavesTheSettings();

    await expect(gallery.sheet).toBeHidden();
    await expect(gallery.firstPiece).toHaveAccessibleName('lilies, page 1, work 1');
  });

  await test.step('sees every picture on the wall, and goes on to the next page from partway down it', async () => {
    expect(await gallery.picturesNotShown()).toEqual([]);
    await expect(gallery.loadingSignOn(gallery.firstPiece)).toHaveCount(0);
    await gallery.scrollsHalfwayDownTheWall();
    await paintWait.twoFrames(page);
    expect(await documentScroll.y(page)).toBeGreaterThan(0);
    await clickInPlace(page, gallery.nextPage);

    await expect(gallery.count).toHaveText(/^Page 2 of /);
    await expect(gallery.firstPiece).toHaveAccessibleName('lilies, page 2, work 1');
  });

  await test.step('opens a piece, and sees its picture and its artist', async () => {
    await expect(gallery.pictureOf(gallery.firstPiece)).toBeVisible();
    await gallery.firstPainting.click();

    await expect(site.title).toHaveText('lilies, page 2, work 1');
    await expect(pictureNamed('lilies, page 2, work 1')).toBeVisible();
    await expect(piece).toContainText('Vredeman de Vries, Hans');
  });

  await test.step('comes back to the wall, on the same page of the same search', async () => {
    await page.goBack();

    await expect(page).toHaveURL(/[?&]gallery-search=lilies(&|$)/);
    await expect(gallery.count).toHaveText(/^Page 2 of /);
    await expect(gallery.firstPiece).toHaveAccessibleName('lilies, page 2, work 1');
    await gallery.openSettings();
    await expect(gallery.searchField).toHaveValue('lilies');
  });
});
