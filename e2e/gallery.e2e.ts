import {type Page, expect} from '@playwright/test';
import {maybe} from '@ryandur/sand';
import {test} from './__test_support/journey';
import {devices, galleryPage, hydration, piecePage, scrolling, siteFrame, tabsTo} from './__test_support';

const searchesForLilies = async (page: Page) => {
  await galleryPage(page).searchField.fill('lilies');
  await galleryPage(page).searchField.press('Enter');
  await expect(page).toHaveURL(/gallery-search=lilies/);
};

const searchedForLiliesInTheSettings = async (page: Page) => {
  const gallery = galleryPage(page);
  await gallery.answerEveryWallFromTheRecording();
  await page.goto('gallery/?gallery-tab=vam');
  await gallery.openSettings();
  await searchesForLilies(page);
  return gallery;
};

test.describe('a reader on an upright phone', {tag: '@iPhone'}, () => {
  test('leaves no gallery settings panel beside the gallery', async ({page}) => {
    const gallery = galleryPage(page);
    await page.goto('gallery/?gallery-tab=vam');
    await expect(gallery.firstPiece).toBeVisible();

    await expect(gallery.settingsPanel).toHaveCount(0);
  });

  test('has the search, the page number and the page size one tap away', async ({page}) => {
    const gallery = galleryPage(page);
    await page.goto('gallery/?gallery-tab=vam');
    await expect(gallery.firstPiece).toBeVisible();

    await gallery.openSettings();

    await expect(gallery.searchField).toBeVisible();
    await expect(gallery.pageNumber).toBeVisible();
    await expect(gallery.pageSize).toBeVisible();
  });

  test('leaves the museum tabs to the gallery settings', async ({page}) => {
    const gallery = galleryPage(page);
    await page.goto('gallery/?gallery-tab=vam');
    await expect(gallery.firstPiece).toBeVisible();

    await expect(gallery.firstMuseumTab).toBeHidden();
  });

  test('gives the focus back to the Gallery settings button on Back, for a reader who opened them by keyboard', async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.answerEveryWallFromTheRecording();
    await page.goto('gallery/?gallery-tab=vam');
    await gallery.openSettingsByKeyboard();
    await searchesForLilies(page);
    await gallery.pageSize.focus();

    await page.goBack();

    await expect(gallery.sheet).toBeHidden();
    await expect(gallery.settings).toBeFocused();
  });

  test('sends nothing typed in the settings and never sent on Back', async ({page}) => {
    const gallery = await searchedForLiliesInTheSettings(page);
    await gallery.pageSize.fill('12');

    await page.goBack();

    await expect(gallery.sheet).toBeHidden();
    await expect(page).not.toHaveURL(/gallery-size=/);
  });

  test('keeps the search when Escape empties the search field and then closes the gallery settings', async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.answerEveryWallFromTheRecording();
    await page.goto('gallery/?gallery-tab=vam&gallery-search=roses&gallery-page=4');
    await gallery.openSettings();
    await gallery.searchField.focus();

    await gallery.searchField.press('Escape');
    await page.keyboard.press('Escape');

    await expect(gallery.sheet).toBeHidden();
    await expect(page).toHaveURL(/gallery-search=roses/);
    await expect(page).toHaveURL(/[?&]gallery-page=4(&|$)/);
  });

  test('a tap outside the gallery settings closes them, with the gallery where it was', async ({page}) => {
    const gallery = galleryPage(page);
    await page.goto('gallery/?gallery-tab=vam');
    await expect(gallery.firstPiece).toBeVisible();
    await gallery.openSettings();

    await page.touchscreen.tap(10, 10);

    await expect(gallery.sheet).toBeHidden();
    await expect(page).toHaveURL(/\?gallery-tab=vam$/);
  });

  test('goes to a page typed in the gallery settings once Escape closes them', async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.answerEveryWallFromTheRecording();
    await page.goto('gallery/?gallery-tab=vam');
    await gallery.openSettings();
    await gallery.pageNumber.fill('2');

    await page.keyboard.press('Escape');

    await expect(page).toHaveURL(/gallery-page=2/);
  });

  test('goes to a page typed in the gallery settings once a tap outside closes them', {tag: '@webkit'}, async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.answerEveryWallFromTheRecording();
    await page.goto('gallery/?gallery-tab=vam');
    await gallery.openSettings();
    await gallery.pageNumber.fill('2');

    await page.touchscreen.tap(10, 10);

    await expect(page).toHaveURL(/gallery-page=2/);
  });
});

test.describe('a reader on a phone, partway down the wall', {tag: '@iPhone'}, () => {
  test('pages on from the pager', async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.hangPageOneOnEveryPage();
    await page.goto('gallery/?gallery-tab=vam');
    await expect(gallery.firstPiece).toBeVisible();
    await gallery.scrollsHalfwayDownTheWall();
    await scrolling.twoFramesLater(page);

    await scrolling.clickWhereItIs(page, gallery.nextPage);

    await expect(gallery.count).toHaveText(/^Page 2 of /);
  });
});

test('a reader who holds an iPad sideways has the search in view and nothing to scroll to sideways', {tag: '@iPadSideways'}, async ({page}) => {
  const gallery = galleryPage(page);
  await page.goto('gallery/?gallery-tab=vam');
  await siteFrame(page).hydrated();
  await expect(gallery.firstPiece).toBeVisible();

  await expect(gallery.searchField).toBeInViewport({ratio: 1});
  expect(await scrolling.leftBeside(page)).toBe(0);
});

test.describe('a reader at a desk or an upright iPad', {tag: ['@iPadUpright', '@desktop']}, () => {
  test('shows the search and the page controls with no Gallery settings button', async ({page}) => {
    const gallery = galleryPage(page);
    await page.goto('gallery/?gallery-tab=vam');
    await expect(gallery.firstPiece).toBeVisible();

    await expect(gallery.searchInTheHeader).toBeVisible();
    await expect(gallery.pageNumberInThePanel).toBeVisible();
    await expect(gallery.settings).toBeHidden();
  });
});

test.describe('a desktop window made narrow', {tag: '@desktop'}, () => {
  test('leaves the gallery where it was when it is no longer a phone\'s width, with words typed in its settings and never sent', async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.answerEveryWallFromTheRecording();
    await page.setViewportSize(devices.iPhone.viewport);
    await page.goto('gallery/?gallery-tab=vam&gallery-page=3');
    await gallery.openSettings();
    await gallery.searchField.fill('lil');

    await page.setViewportSize(devices.desktop.viewport);

    await expect(gallery.sheet).toBeHidden();
    await expect(page).not.toHaveURL(/gallery-search=/);
    await expect(page).toHaveURL(/[?&]gallery-page=3(&|$)/);
  });
});

test.describe('a visitor at a desk', {tag: '@desktop'}, () => {
  test('scrolls to the end of the wall, where the pager leaves the last piece’s name in the clear', async ({page}) => {
    const gallery = galleryPage(page);
    await page.goto('gallery/?gallery-tab=vam');
    await siteFrame(page).hydrated();
    await expect(gallery.count).toHaveText(/^Page 1 of /);

    await page.keyboard.press('End');
    await expect.poll(() => scrolling.leftBelow(page)).toBeLessThan(1);

    expect(await gallery.isAboveThePager(gallery.lastPiece)).toBe(true);
  });

  test('keeps the words sent from a piece\'s page in the search while the gallery loads', async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.answerEveryWallFromTheRecording();
    await page.goto('gallery/O9138?gallery-tab=vam&gallery-search=roses');
    await expect(gallery.searchField).toHaveValue('roses');
    const galleryArrives = await gallery.holdTheScriptsStillToLoad();
    await gallery.searchField.fill('lilies');

    await gallery.searchField.press('Enter');

    await expect(gallery.searchField).toHaveValue('lilies');
    galleryArrives();
    await expect(page).toHaveURL(/[?&]gallery-search=lilies(&|$)/);
  });

  test('goes to a page typed in exponent form', async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.answerEveryWallFromTheRecording();
    await page.goto('gallery/?gallery-tab=vam');
    await siteFrame(page).hydrated();
    await gallery.pageNumber.fill('1e2');

    await gallery.go.click();

    await expect(page).toHaveURL(/[?&]gallery-page=100(&|$)/);
  });

  test('sends a number per page typed in exponent form', async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.answerEveryWallFromTheRecording();
    await page.goto('gallery/?gallery-tab=vam');
    await siteFrame(page).hydrated();
    await gallery.pageSize.fill('1e1');

    await gallery.go.click();

    await expect(page).toHaveURL(/[?&]gallery-size=10(&|$)/);
  });

  test('should see each picture on the wall once it arrives', {tag: ['@firefox', '@webkit', '@serverRendered']}, async ({page}) => {
    await page.goto('gallery/?gallery-tab=vam');
    const gallery = galleryPage(page);
    await expect(gallery.firstPiece).toBeVisible();

    expect(await gallery.picturesNotShown()).toEqual([]);
  });

  test('has nothing to scroll to sideways on a far page of the gallery in a narrow window', async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.answerEveryWallFromTheRecording();
    await page.setViewportSize({width: 640, height: 900});
    await page.goto('gallery/?gallery-tab=vam&gallery-page=1000');
    await siteFrame(page).hydrated();
    await expect(gallery.count).toHaveText(/^Page 1,000 of /);

    expect(await scrolling.leftBeside(page)).toBe(0);
  });

  test('has nothing to scroll to sideways on a piece whose picture is partly here', async ({page}) => {
    const {opensAPieceWhosePictureStopsHalfway, loadingSign} = piecePage(page);
    await opensAPieceWhosePictureStopsHalfway();
    await expect(loadingSign).toBeVisible();

    expect(await scrolling.leftBeside(page)).toBe(0);
  });

  test('keeps the focus on a piece whose picture arrives while it holds it', async ({page}) => {
    const gallery = galleryPage(page);
    const letThePicturesThrough = await gallery.holdEveryPicture();
    await page.goto('gallery/?gallery-tab=vam');
    const piece = gallery.firstPainting;
    await piece.focus();

    letThePicturesThrough();

    await expect(gallery.pictureOf(gallery.firstPiece)).toBeVisible();
    await expect(piece).toBeFocused();
  });

  test('shows the page the address is on in the page field', {tag: '@serverRendered'}, async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.answerEveryWallFromTheRecording();

    await page.goto('gallery/?gallery-tab=vam&gallery-page=4');
    await siteFrame(page).hydrated();

    await expect(gallery.pageNumber).toHaveValue('4');
  });

  test('shows the page size the address asks for in the per page field', {tag: '@serverRendered'}, async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.answerEveryWallFromTheRecording();

    await page.goto('gallery/?gallery-tab=vam&gallery-size=30');
    await siteFrame(page).hydrated();

    await expect(gallery.pageSize).toHaveValue('30');
  });

  test('keeps the focus and the letters of a reader who types in the search while a link saved with the old museum and search names is renamed', {tag: '@serverRendered'}, async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.answerEveryWallFromTheRecording();
    const saved = 'gallery/?tab=vam&search=roses';
    await hydration(page).holdBack(saved);
    await page.goto(saved);
    await gallery.searchField.fill('tulips');

    await hydration(page).release();

    await expect(page).toHaveURL(/\/gallery\/\?gallery-tab=vam&gallery-search=roses$/);
    await siteFrame(page).hydrated();
    await expect(gallery.searchField).toHaveValue('tulips');
    await expect(gallery.searchField).toBeFocused();
  });

  test('keeps the focus on the page field of a reader who types a page before the page\'s script runs and sends it with Enter after', {tag: '@serverRendered'}, async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.answerEveryWallFromTheRecording();
    await hydration(page).holdBack('gallery/?gallery-tab=vam&gallery-page=4&gallery-size=30');
    await page.goto('gallery/?gallery-tab=vam&gallery-page=4&gallery-size=30');
    await gallery.pageNumber.fill('7');
    await hydration(page).release();
    await siteFrame(page).hydrated();

    await gallery.pageNumber.press('Enter');

    await expect(page).toHaveURL(/gallery-page=7/);
    await expect(gallery.pageNumber).toBeFocused();
  });

  test('keeps the focus and the number of a reader who types a page before the script renames an old address', {tag: '@serverRendered'}, async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.answerEveryWallFromTheRecording();
    await hydration(page).holdBack('gallery/?tab=vam&page=4&size=30');
    await page.goto('gallery/?tab=vam&page=4&size=30');
    await gallery.pageNumber.fill('7');

    await hydration(page).release();
    await siteFrame(page).hydrated();

    await expect(page).toHaveURL(/gallery-page=4/);
    await expect(gallery.pageNumber).toHaveValue('7');
    await expect(gallery.pageNumber).toBeFocused();
  });

  test('opens a new search on its first page', {tag: ['@firefox', '@webkit', '@serverRendered']}, async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.answerEveryWallFromTheRecording();
    await page.goto('gallery/?gallery-tab=vam&gallery-page=40');
    await siteFrame(page).hydrated();

    await gallery.searchField.fill('lilies');
    await gallery.searchField.press('Enter');

    await expect(page).toHaveURL(/[?&]gallery-search=lilies/);
    await expect(page).toHaveURL(/[?&]gallery-page=1(&|$)/);
    await expect(gallery.count).toHaveText(/^Page 1 of /);
  });

  test('lands at the top of the page it goes to from the page field, in a window so short that the emptied wall still scrolls', async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.answerEveryWallFromTheRecording();
    await page.setViewportSize({width: 1440, height: 400});
    await page.goto('gallery/?gallery-tab=vam');
    await expect(gallery.firstPiece).toBeVisible();
    await gallery.lastPiece.scrollIntoViewIfNeeded();
    await expect.poll(() => scrolling.documentY(page)).toBeGreaterThan(0);

    await gallery.pageNumber.fill('2');
    await gallery.go.click();
    await expect(page).toHaveURL(/gallery-page=2/);

    await expect.poll(() => scrolling.documentY(page)).toBe(0);
  });

  test('takes the loading sign off a piece once its picture arrives', async ({page}) => {
    const gallery = galleryPage(page);
    const letThePicturesThrough = await gallery.holdEveryPicture();
    await page.goto('gallery/?gallery-tab=vam');
    const work = gallery.firstPiece;
    await expect(gallery.loadingSignOn(work)).toHaveCount(1);

    letThePicturesThrough();

    await expect(gallery.pictureOf(work)).toBeVisible();
    await expect(gallery.loadingSignOn(work)).toHaveCount(0);
  });

  test('takes the loading sign off a piece whose picture will not load', async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.refuseEveryPicture();
    const letThePicturesGo = await gallery.holdEveryPicture();
    await page.goto('gallery/?gallery-tab=vam');
    const work = gallery.firstPiece;
    await expect(gallery.loadingSignOn(work)).toHaveCount(1);

    letThePicturesGo();

    await expect(gallery.standInOf(work)).toBeVisible();
    await expect(gallery.loadingSignOn(work)).toHaveCount(0);
  });

  test('shows a stand-in naming the piece when its picture will not load', async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.refuseEveryPicture();
    await page.goto('gallery/?gallery-tab=vam');
    const work = gallery.firstPiece;

    await expect(gallery.standInOf(work)).toBeVisible();
    const said = maybe(await gallery.standInOf(work).getAttribute('alt')).orElse('');
    await expect(work).toHaveAccessibleName(said.replace(/ would not load$/, ''));
  });

  test('leaves no link on a piece whose picture will not load', async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.refuseEveryPicture();
    await page.goto('gallery/?gallery-tab=vam');
    const work = gallery.firstPiece;

    await expect(gallery.standInOf(work)).toBeVisible();
    await expect(gallery.linkOn(work)).toHaveCount(0);
  });
});

test.describe('a reader on a phone held sideways, partway down the gallery', {tag: '@phoneSideways'}, () => {
  test('following NEXT opens the next page at its top', async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.answerEveryWallFromTheRecording();
    await page.goto('gallery/?gallery-tab=vam');
    await expect(gallery.firstPiece).toBeVisible();
    await gallery.lastPiece.scrollIntoViewIfNeeded();
    await gallery.nextPage.scrollIntoViewIfNeeded();
    await expect.poll(() => scrolling.documentY(page)).toBeGreaterThan(0);

    await gallery.nextPage.click();
    await expect(page).toHaveURL(/gallery-page=2/);

    await expect.poll(() => scrolling.documentY(page)).toBe(0);
  });
});

test.describe('a keyboard reader at a desk', {tag: '@desktop'}, () => {
  test('meets the gallery right after the page controls', async ({page}) => {
    const gallery = galleryPage(page);
    await page.goto('gallery/?gallery-tab=vam');
    await expect(gallery.firstPiece).toBeVisible();
    await gallery.go.focus();

    await tabsTo(page, gallery.firstMuseumTab, {within: 1});

    await expect(gallery.firstMuseumTab).toBeFocused();
  });
});
