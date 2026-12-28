import {type Page, expect} from '@playwright/test';
import {maybe} from '@ryandur/sand';
import {test} from './__test_support/journey';
import {devices, galleryPage, hydration, piecePage, scrolling, siteFrame, tabsTo} from './__test_support';

const pageThreeSentFromPageTwo = async (page: Page) => {
  const gallery = galleryPage(page);
  await gallery.answerEveryWallFromTheRecording();
  await page.goto('gallery/?gallery-tab=vam&gallery-page=2');
  await siteFrame(page).hydrated();
  await gallery.pageNumber.fill('3');
  await gallery.pageNumber.press('Enter');
  await expect(gallery.count).toHaveText(/^Page 3 of /);
  return gallery;
};

const pageOfEveryPiece = (page: number): RegExp => new RegExp(`^Page ${page} of \\d,\\d{3}$`);

const onPageTwoOfRoses = async (page: Page) => {
  const gallery = galleryPage(page);
  await gallery.answerEveryWallFromTheRecording();
  await gallery.answerEverySearchWithTwoPages();
  await page.goto('gallery/?gallery-tab=vam&gallery-search=roses&gallery-page=2');
  await siteFrame(page).hydrated();
  await expect(gallery.count).toHaveText('Page 2 of 2');
  return gallery;
};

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

test.describe('a reader on a phone, upright or sideways', {tag: '@iPhone'}, () => {
  test('reads the search label once the settings are open', async ({page}) => {
    const gallery = galleryPage(page);
    await page.goto('gallery/?gallery-tab=vam');
    await gallery.openSettings();
    await expect(gallery.searchField).toBeVisible();

    await expect(gallery.searchField).toHaveAccessibleName('Search');
  });

  test('keeps a keyboard reader in the page field after Tab from a number per page typed in the settings', async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.answerEveryWallFromTheRecording();
    await page.goto('gallery/?gallery-tab=vam');
    await siteFrame(page).hydrated();
    await gallery.openSettings();
    await gallery.pageSize.fill('12');

    await gallery.pageSize.press('Tab');

    await expect(page).toHaveURL(/[?&]gallery-size=12(&|$)/);
    await expect(gallery.pageNumber).toBeFocused();
  });

  test('puts the page field in the settings back to the last page when the museum answers while it is in use', async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.answerEveryWallFromTheRecording();
    const {promise: answered, resolve: answer} = Promise.withResolvers<void>();
    await page.route(/\/vam\/objects\/search\?.*page=99999/, async route => {
      await answered;
      await route.fallback();
    });
    await page.goto('gallery/?gallery-tab=vam&gallery-page=99999&gallery-size=8');
    await siteFrame(page).hydrated();
    await gallery.openSettings();
    await gallery.pageNumber.click();
    answer();
    await expect(gallery.count).toHaveText(/ of [\d,]+$/);
    const lastPage = maybe(await gallery.count.textContent())
      .map(count => count.replace(/^.* of /, '').replaceAll(',', '')).orElse('');

    await gallery.pageNumber.press('Tab');

    await expect(gallery.pageNumber).toHaveValue(lastPage);
  });

  test('lands in the search field from a tap on its label', async ({page}) => {
    const gallery = galleryPage(page);
    await page.goto('gallery/?gallery-tab=vam');
    await gallery.openSettings();
    await expect(gallery.searchField).toBeVisible();

    await gallery.tapSearchLabel();
    await expect(gallery.searchField).toBeFocused();
  });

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

  test('reads the museum on the Gallery settings button', async ({page}) => {
    const gallery = galleryPage(page);
    await page.goto('gallery/?gallery-tab=vam');

    await expect(gallery.settings).toContainText('The Victoria and Albert Museum');
  });

  test('reads the search word in quotes on the Gallery settings button once there is one', async ({page}) => {
    const gallery = galleryPage(page);
    await page.goto('gallery/?gallery-tab=vam&gallery-search=100%25');

    await expect(gallery.settings).toContainText('“100%”');
  });

  test('names the Gallery settings button with the words it shows', async ({page}) => {
    const gallery = galleryPage(page);
    await page.goto('gallery/?gallery-tab=vam&gallery-search=100%25');

    await expect(gallery.settings).toHaveAccessibleName('Gallery settings: The Victoria and Albert Museum, 100%');
  });

  test('reads the next page on the pager after the arrow moves on', async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.hangPageOneOnEveryPage();
    await page.goto('gallery/?gallery-tab=vam');
    await expect(gallery.firstPiece).toBeVisible();

    await gallery.nextPage.tap();

    await expect(gallery.count).toHaveText(/^Page 2 of /);
  });

  test('opens the gallery settings on the museum the gallery shows', async ({page}) => {
    const gallery = galleryPage(page);
    await page.goto('gallery/?gallery-tab=vam');

    await gallery.openSettings();

    await expect(gallery.museumChosen).toHaveText('The Victoria and Albert Museum');
  });

  test('shows another museum\'s pieces once it is chosen, with the settings still open on the choice', async ({page}) => {
    const gallery = galleryPage(page);
    await page.goto('gallery/?gallery-tab=vam&gallery-page=1&gallery-size=8');
    await gallery.openSettings();
    await gallery.museum.focus();

    await gallery.museum.selectOption({label: 'Harvard Art Museums'});

    await expect(page).toHaveURL(/gallery-tab=harvard/);
    await expect(gallery.firstPiece).toBeVisible();
    await expect(gallery.sheet).toBeVisible();
    await expect(gallery.museum).toBeFocused();
  });

  test('leaves the museum tabs to the gallery settings', async ({page}) => {
    const gallery = galleryPage(page);
    await page.goto('gallery/?gallery-tab=vam');
    await expect(gallery.firstPiece).toBeVisible();

    await expect(gallery.firstDoor).toBeHidden();
  });

  test('searches from the gallery settings on Enter, with them still open on the search', async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.answerEveryWallFromTheRecording();
    await page.goto('gallery/?gallery-tab=vam');
    await gallery.openSettings();
    await gallery.searchField.fill('lilies');

    await gallery.searchField.press('Enter');

    await expect(page).toHaveURL(/gallery-search=lilies/);
    await expect(gallery.sheet).toBeVisible();
    await expect(gallery.searchField).toBeFocused();
  });

  test('shows the first page in the gallery settings after a search made there from a later page', async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.answerEveryWallFromTheRecording();
    await page.goto('gallery/?gallery-tab=vam&gallery-page=40');
    await gallery.openSettings();
    await gallery.searchField.fill('lilies');

    await gallery.searchField.press('Enter');

    await expect(page).toHaveURL(/[?&]gallery-page=1(&|$)/);
    await expect(gallery.pageNumber).toHaveValue('1');
  });

  test('closes the gallery settings on Back from a search made there, and opens them again on the address\'s words', async ({page}) => {
    const gallery = await searchedForLiliesInTheSettings(page);

    await page.goBack();

    await expect(page).not.toHaveURL(/gallery-search=/);
    await expect(gallery.sheet).toBeHidden();
    await gallery.openSettings();
    await expect(gallery.searchField).toHaveValue('');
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

  test('waits for Enter before searching the words typed in the gallery settings', async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.answerEveryWallFromTheRecording();
    await page.goto('gallery/?gallery-tab=vam');
    await gallery.openSettings();

    await gallery.searchField.pressSequentially('lilies');

    await expect(gallery.searchField).toHaveValue('lilies');
    await expect(page).not.toHaveURL(/gallery-search=/);
  });

  test('goes to the page typed in the gallery settings once the reader leaves the field', async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.answerEveryWallFromTheRecording();
    await page.goto('gallery/?gallery-tab=vam');
    await gallery.openSettings();
    await gallery.pageNumber.fill('2');

    await gallery.pageNumber.press('Tab');

    await expect(page).toHaveURL(/gallery-page=2/);
    await expect(gallery.sheet).toBeVisible();
  });

  test('shows the number per page typed in the gallery settings on Enter', async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.answerEveryWallFromTheRecording();
    await page.goto('gallery/?gallery-tab=vam');
    await gallery.openSettings();
    await gallery.pageSize.fill('12');

    await gallery.pageSize.press('Enter');

    await expect(page).toHaveURL(/gallery-size=12/);
  });

  test('opens the gallery settings again on the number per page sent from them with Enter', async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.answerEveryWallFromTheRecording();
    await page.goto('gallery/?gallery-tab=vam&gallery-size=30');
    await gallery.openSettings();
    await gallery.pageSize.fill('10');
    await gallery.pageSize.press('Enter');
    await expect(page).toHaveURL(/[?&]gallery-size=10(&|$)/);
    await page.keyboard.press('Escape');
    await expect(gallery.sheet).toBeHidden();

    await gallery.openSettings();

    await expect(gallery.pageSize).toHaveValue('10');
  });

  test('goes to the last page offered in the gallery settings on Enter, when the address\'s page is past it', async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.answerEveryWallFromTheRecording();
    await page.goto('gallery/?gallery-tab=vam&gallery-page=99999&gallery-size=8');
    await expect(gallery.count).toHaveText(/ of 1,247$/);
    await gallery.openSettings();

    await gallery.pageNumber.press('Enter');

    await expect(page).toHaveURL(/[?&]gallery-page=1247(&|$)/);
  });

  test('keeps the reader in the page field after Enter in the gallery settings', async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.answerEveryWallFromTheRecording();
    await page.goto('gallery/?gallery-tab=vam&gallery-page=3');
    await gallery.openSettings();
    await gallery.pageNumber.fill('2');

    await gallery.pageNumber.press('Enter');

    await expect(page).toHaveURL(/[?&]gallery-page=2(&|$)/);
    await expect(gallery.pageNumber).toBeFocused();
  });

  test('offers the last page in the gallery settings when the address\'s page is past it', async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.answerEveryWallFromTheRecording();
    await page.goto('gallery/?gallery-tab=vam&gallery-page=99999&gallery-size=8');
    await expect(gallery.count).toHaveText(/ of 1,247$/);

    await gallery.openSettings();

    await expect(gallery.pageNumber).toHaveValue('1247');
  });

  test('puts back the page it is on when the reader leaves a page past the last', async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.answerEveryWallFromTheRecording();
    await page.goto('gallery/?gallery-tab=vam&gallery-page=3');
    await expect(gallery.count).toHaveText(/^Page 3 of /);
    await gallery.openSettings();
    await gallery.pageNumber.fill('999999');

    await gallery.pageNumber.press('Tab');

    await expect(gallery.pageNumber).toHaveValue('3');
    await expect(page).toHaveURL(/gallery-page=3/);
  });

  test('keeps a refused page in the field on Enter, for the browser to say why, with the gallery where it was', async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.answerEveryWallFromTheRecording();
    await page.goto('gallery/?gallery-tab=vam&gallery-page=3');
    await expect(gallery.count).toHaveText(/^Page 3 of /);
    await gallery.openSettings();
    await gallery.pageNumber.fill('0');

    await gallery.pageNumber.press('Enter');

    await expect(gallery.pageNumber).toHaveValue('0');
    await expect(gallery.pageNumber).toBeFocused();
    await expect(page).toHaveURL(/gallery-page=3/);
  });

  test('asks for no button to apply the gallery settings', async ({page}) => {
    const gallery = galleryPage(page);
    await page.goto('gallery/?gallery-tab=vam');

    await gallery.openSettings();

    await expect(gallery.waysToApplyTheSettings).toHaveCount(0);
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

  test('Escape closes the gallery settings', async ({page}) => {
    const gallery = galleryPage(page);
    await page.goto('gallery/?gallery-tab=vam');
    await gallery.openSettings();

    await page.keyboard.press('Escape');

    await expect(gallery.sheet).toBeHidden();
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

  test('shows the page the pager moved to in the gallery settings, after a page sent there with Enter', async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.answerEveryWallFromTheRecording();
    await page.goto('gallery/?gallery-tab=vam');
    await gallery.openSettings();
    await gallery.pageNumber.fill('2');
    await gallery.pageNumber.press('Enter');
    await expect(page).toHaveURL(/gallery-page=2/);
    await page.keyboard.press('Escape');
    await gallery.nextPage.click();
    await expect(page).toHaveURL(/gallery-page=3/);

    await gallery.openSettings();

    await expect(gallery.pageNumber).toHaveValue('3');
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

test.describe('a reader at a tablet\'s width', {tag: '@iPadUpright'}, () => {
  test('reads the search label', async ({page}) => {
    const gallery = galleryPage(page);
    await page.goto('gallery/?gallery-tab=vam');
    await expect(gallery.searchField).toBeVisible();

    await expect(gallery.searchField).toHaveAccessibleName('Search');
  });

  test('lands in the search field from a tap on its label', async ({page}) => {
    const gallery = galleryPage(page);
    await page.goto('gallery/?gallery-tab=vam');
    await expect(gallery.searchField).toBeVisible();

    await gallery.tapSearchLabel();
    await expect(gallery.searchField).toBeFocused();
  });
});

test.describe('a reader at a desk\'s width', {tag: '@desktop'}, () => {
  test('shows the search and the page controls with no Gallery settings button', async ({page}) => {
    const gallery = galleryPage(page);
    await page.goto('gallery/?gallery-tab=vam');
    await expect(gallery.firstPiece).toBeVisible();

    await expect(gallery.searchInTheHeader).toBeVisible();
    await expect(gallery.pageNumberInThePanel).toBeVisible();
    await expect(gallery.settings).toBeHidden();
  });

  test('shows the museum tabs', async ({page}) => {
    const gallery = galleryPage(page);
    await page.goto('gallery/?gallery-tab=vam');

    await expect(gallery.firstDoor).toBeVisible();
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

test.describe('a desktop window made narrow', {tag: '@desktop'}, () => {
  test('offers the Gallery settings once it is a phone\'s width', async ({page}) => {
    const gallery = galleryPage(page);
    await page.goto('gallery/?gallery-tab=vam');
    await expect(gallery.settings).toBeHidden();

    await page.setViewportSize(devices.iPhone.viewport);

    await expect(gallery.settings).toBeVisible();
  });

  test('closes the gallery settings once it is no longer a phone\'s width', async ({page}) => {
    const gallery = galleryPage(page);
    await page.setViewportSize(devices.iPhone.viewport);
    await page.goto('gallery/?gallery-tab=vam');
    await gallery.openSettings();

    await page.setViewportSize(devices.desktop.viewport);

    await expect(gallery.sheet).toBeHidden();
  });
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

  test('leaves the gallery with one Back after a reset over words never sent', async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.answerEveryWallFromTheRecording();
    await page.goto('');
    await page.goto('gallery/?gallery-tab=vam&gallery-page=2');
    await siteFrame(page).hydrated();
    await gallery.searchField.fill('lil');
    await gallery.resetSearch.click();
    await expect(gallery.searchField).toHaveValue('');

    await page.goBack();

    await expect(page).not.toHaveURL(/gallery/);
  });

  test('goes back to the last page from the pager when the address\'s page is past it', async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.answerEveryWallFromTheRecording();
    await page.goto('gallery/?gallery-tab=vam&gallery-page=99999&gallery-size=8');
    await expect(gallery.count).toHaveText(/ of 1,247$/);

    await gallery.previousPage.click();

    await expect(page).toHaveURL(/[?&]gallery-page=1247(&|$)/);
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

  test('stays on its page when the museum it shows is tapped', async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.answerEveryWallFromTheRecording();
    await page.goto('gallery/?gallery-tab=vam&gallery-page=40');
    await siteFrame(page).hydrated();

    await gallery.doorTo('The Victoria and Albert Museum').click();

    await expect(page).toHaveURL(/[?&]gallery-page=40(&|$)/);
  });

  test('sends a page from an address whose size the per page field would refuse', async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.answerEveryWallFromTheRecording();
    await page.goto('gallery/?gallery-tab=vam&gallery-size=200');
    await siteFrame(page).hydrated();
    await gallery.pageNumber.fill('3');

    await gallery.go.click();

    await expect(page).toHaveURL(/[?&]gallery-page=3(&|$)/);
  });

  test('sends a number per page from an address whose page the page field would refuse', async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.answerEveryWallFromTheRecording();
    await page.goto('gallery/?gallery-tab=vam&gallery-page=0');
    await siteFrame(page).hydrated();
    await gallery.pageSize.fill('45');

    await gallery.go.click();

    await expect(page).toHaveURL(/[?&]gallery-size=45(&|$)/);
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

  test('goes to a page that exists at the number per page sent with it', async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.answerEveryWallFromTheRecording();
    await page.goto('gallery/?gallery-tab=vam&gallery-size=8');
    await siteFrame(page).hydrated();
    await expect(gallery.count).toHaveText(/ of 1,247$/);
    await gallery.pageSize.fill('4');
    await gallery.pageNumber.fill('2000');

    await gallery.go.click();

    await expect(page).toHaveURL(/[?&]gallery-page=2000(&|$)/);
    await expect(page).toHaveURL(/[?&]gallery-size=4(&|$)/);
  });

  test('goes to the last page when the page sent is past the end at the number per page sent with it', async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.answerEveryWallFromTheRecording();
    await page.goto('gallery/?gallery-tab=vam&gallery-size=8');
    await siteFrame(page).hydrated();
    await expect(gallery.count).toHaveText(/ of 1,247$/);
    await gallery.pageSize.fill('100');
    await gallery.pageNumber.fill('2000');

    await gallery.go.click();

    await expect(page).toHaveURL(/[?&]gallery-page=100(&|$)/);
    await expect(page).toHaveURL(/[?&]gallery-size=100(&|$)/);
  });

  test('changes the number per page on a search that finds nothing', async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.answerEverySearchWithNothing();
    await page.goto('gallery/?gallery-tab=vam&gallery-search=zzzz');
    await siteFrame(page).hydrated();
    await expect(gallery.emptyWall).toBeVisible();
    await gallery.pageSize.fill('10');

    await gallery.pageSize.press('Enter');

    await expect(page).toHaveURL(/[?&]gallery-size=10(&|$)/);
  });

  test('should see each picture on the wall once it arrives', {tag: ['@chromium', '@firefox', '@webkit', '@serverRendered']}, async ({page}) => {
    await page.goto('gallery/?gallery-tab=vam');
    const gallery = galleryPage(page);
    await expect(gallery.firstPiece).toBeVisible();

    expect(await gallery.picturesNotShown()).toEqual([]);
  });

  test('has nothing to scroll to sideways on the wall while its lower pictures wait for the reader to scroll', async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.answerEveryWallFromTheRecording();
    await page.setViewportSize({width: 768, height: 1024});
    await page.goto('gallery/?gallery-tab=vam');
    await siteFrame(page).hydrated();
    await expect(gallery.lastPiece).toBeVisible();

    expect(await scrolling.leftBeside(page)).toBe(0);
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

  test('keeps the focus on the search after searching with Enter', async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.answerEveryWallFromTheRecording();
    await gallery.answerEverySearchWithTwoPages();
    await page.goto('gallery/?gallery-tab=vam&gallery-page=2');
    await siteFrame(page).hydrated();
    await expect(gallery.count).toHaveText(pageOfEveryPiece(2));
    await gallery.searchField.fill('lilies');

    await gallery.searchField.press('Enter');

    await expect(page).toHaveURL(/gallery-search=lilies/);
    await expect(gallery.count).toHaveText('Page 1 of 2');
    await scrolling.twoFramesLater(page);
    await expect(gallery.searchField).toBeFocused();
  });

  test('shows every piece again from the first page when the search is emptied and sent with Enter', async ({page}) => {
    const gallery = await onPageTwoOfRoses(page);

    await gallery.searchField.fill('');
    await gallery.searchField.press('Enter');

    await expect(page).not.toHaveURL(/gallery-search/);
    await expect(gallery.count).toHaveText(pageOfEveryPiece(1));
  });

  test('shows every piece again when the search is emptied and sent with its button', async ({page}) => {
    const gallery = await onPageTwoOfRoses(page);

    await gallery.searchField.fill('');
    await gallery.submitSearch.click();

    await expect(page).not.toHaveURL(/gallery-search/);
    await expect(gallery.count).toHaveText(pageOfEveryPiece(1));
  });

  test('keeps the focus on the search after an empty one is sent with Enter', async ({page}) => {
    const gallery = await onPageTwoOfRoses(page);

    await gallery.searchField.fill('');
    await gallery.searchField.press('Enter');

    await expect(page).not.toHaveURL(/gallery-search/);
    await expect(gallery.count).toHaveText(pageOfEveryPiece(1));
    await scrolling.twoFramesLater(page);
    await expect(gallery.searchField).toBeFocused();
  });

  test('leaves the gallery with one Back after Enter in a search with nothing to clear', async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.answerEveryWallFromTheRecording();
    await page.goto('');
    await page.goto('gallery/?gallery-tab=vam&gallery-page=3');
    await siteFrame(page).hydrated();

    await gallery.searchField.press('Enter');
    await scrolling.twoFramesLater(page);

    await page.goBack();

    await expect(page).not.toHaveURL(/\/gallery\//);
  });

  test('stays on its page when Enter is pressed in a search with nothing to clear', async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.answerEveryWallFromTheRecording();
    await page.goto('gallery/?gallery-tab=vam&gallery-page=3');
    await siteFrame(page).hydrated();
    await expect(gallery.count).toHaveText(/^Page 3 of /);

    await gallery.searchField.press('Enter');
    await scrolling.twoFramesLater(page);

    await expect(gallery.count).toHaveText(/^Page 3 of /);
    await expect(page).toHaveURL(/[?&]gallery-page=3(&|$)/);
  });

  test('stays on a piece when Enter is pressed in a search with nothing to clear', async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.answerEveryWallFromTheRecording();
    await page.goto('gallery/O9138?gallery-tab=vam&gallery-page=40');
    await siteFrame(page).hydrated();

    await gallery.searchField.press('Enter');
    await scrolling.twoFramesLater(page);

    await expect(page).toHaveURL(/\/gallery\/O9138\?gallery-tab=vam&gallery-page=40$/);
  });

  test('keeps the focus on the reset button after a keyboard reader clears a search with it', async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.answerEveryWallFromTheRecording();
    await gallery.answerEverySearchWithTwoPages();
    await page.goto('gallery/?gallery-tab=vam&gallery-search=lilies');
    await siteFrame(page).hydrated();
    await expect(gallery.count).toHaveText('Page 1 of 2');
    await gallery.resetSearch.focus();

    await gallery.resetSearch.press('Enter');

    await expect(page).not.toHaveURL(/gallery-search=/);
    await expect(gallery.searchField).toHaveValue('');
    await expect(gallery.count).toHaveText(pageOfEveryPiece(1));
    await scrolling.twoFramesLater(page);
    await expect(gallery.resetSearch).toBeFocused();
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

  test('keeps the focus and the letters of a reader who types in the search while a link saved with the old search name is renamed', {tag: '@serverRendered'}, async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.answerEveryWallFromTheRecording();
    const saved = 'gallery/?gallery-tab=vam&search=roses';
    await hydration(page).holdBack(saved);
    await page.goto(saved);
    await gallery.searchField.fill('tulips');

    await hydration(page).release();

    await expect(page).toHaveURL(/\/gallery\/\?gallery-tab=vam&gallery-search=roses$/);
    await siteFrame(page).hydrated();
    await expect(gallery.searchField).toHaveValue('tulips');
    await expect(gallery.searchField).toBeFocused();
  });

  test('keeps the focus and the letters of a reader who types in the search while a link saved with the old museum name is renamed', async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.answerEveryWallFromTheRecording();
    const saved = 'gallery/?tab=harvard';
    await hydration(page).holdBack(saved);
    await page.goto(saved);
    await gallery.searchField.fill('roses');

    await hydration(page).release();

    await expect(page).toHaveURL(/\/gallery\/\?gallery-tab=harvard$/);
    await siteFrame(page).hydrated();
    await expect(gallery.searchField).toHaveValue('roses');
    await expect(gallery.searchField).toBeFocused();
  });

  test('keeps the focus and the letters of a reader who types in the search before the page\'s script runs', async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.answerEveryWallFromTheRecording();
    await hydration(page).holdBack('gallery/?gallery-tab=vam&gallery-search=lilies');
    await page.goto('gallery/?gallery-tab=vam&gallery-search=lilies');
    await gallery.searchField.fill('roses');

    await hydration(page).release();
    await siteFrame(page).hydrated();

    await expect(gallery.searchField).toHaveValue('roses');
    await expect(gallery.searchField).toBeFocused();
  });

  test('keeps the focus and the number of a reader who types a page before the page\'s script runs', async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.answerEveryWallFromTheRecording();
    await hydration(page).holdBack('gallery/?gallery-tab=vam&gallery-page=4&gallery-size=30');
    await page.goto('gallery/?gallery-tab=vam&gallery-page=4&gallery-size=30');
    await gallery.pageNumber.fill('7');

    await hydration(page).release();
    await siteFrame(page).hydrated();

    await expect(gallery.pageNumber).toHaveValue('7');
    await expect(gallery.pageNumber).toBeFocused();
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

  test('shows the address\'s words in the search after Back and then Forward from a search made with Enter', async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.answerEveryWallFromTheRecording();
    await page.goto('gallery/?gallery-tab=vam');
    await siteFrame(page).hydrated();
    await gallery.searchField.fill('lilies');
    await gallery.searchField.press('Enter');
    await expect(page).toHaveURL(/gallery-search=lilies/);

    await page.goBack();
    await expect(page).not.toHaveURL(/gallery-search=/);
    await expect(gallery.searchField).toHaveValue('');
    await page.goForward();

    await expect(page).toHaveURL(/gallery-search=lilies/);
    await expect(gallery.searchField).toHaveValue('lilies');
  });

  test('opens a new search on its first page', {tag: ['@chromium', '@firefox', '@webkit', '@serverRendered']}, async ({page}) => {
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

  test('changes the number per page from an address whose page is past the last page', async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.answerEveryWallFromTheRecording();
    await page.goto('gallery/?gallery-tab=vam&gallery-page=99999&gallery-size=8');
    await siteFrame(page).hydrated();
    await expect(gallery.count).toHaveText(/ of /);

    await gallery.pageSize.fill('25');
    await gallery.go.click();

    await expect(page).toHaveURL(/gallery-size=25/);
  });

  test('lands on the last page when a number per page puts the page past the end', async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.answerEveryWallFromTheRecording();
    await page.goto('gallery/?gallery-tab=vam&gallery-page=500&gallery-size=8');
    await siteFrame(page).hydrated();
    await expect(gallery.count).toHaveText(/^Page 500 of /);

    await gallery.pageSize.fill('100');
    await gallery.go.click();

    await expect(page).toHaveURL(/[?&]gallery-page=100(&|$)/);
  });

  test('shows the page the pager moved to in the page field of a gallery reached by its link', async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.answerEveryWallFromTheRecording();
    await page.goto('');
    await siteFrame(page).hydrated();
    await siteFrame(page).railLink('Gallery').click();
    await gallery.doorTo('The Victoria and Albert Museum').click();
    await expect(gallery.count).toHaveText(/^Page 1 of /);

    await gallery.nextPage.click();

    await expect(gallery.count).toHaveText(/^Page 2 of /);
    await expect(gallery.pageNumber).toHaveValue('2');
  });

  test('keeps a page typed and never sent in the page field after the pager moves, with the count naming the page shown', async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.answerEveryWallFromTheRecording();
    await page.goto('gallery/?gallery-tab=vam&gallery-page=3');
    await siteFrame(page).hydrated();
    await gallery.pageNumber.fill('9');

    await gallery.nextPage.click();

    await expect(gallery.count).toHaveText(/^Page 4 of /);
    await expect(gallery.pageNumber).toHaveValue('9');
  });

  test('shows the page the pager moved to in the page field, after a page sent with Enter', async ({page}) => {
    const gallery = await pageThreeSentFromPageTwo(page);

    await gallery.nextPage.click();

    await expect(gallery.count).toHaveText(/^Page 4 of /);
    await expect(gallery.pageNumber).toHaveValue('4');
  });

  test('shows the address\'s words in the search after Back between two searches made with Enter', async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.answerEveryWallFromTheRecording();
    await page.goto('gallery/?gallery-tab=vam');
    await siteFrame(page).hydrated();
    await gallery.searchField.fill('roses');
    await gallery.searchField.press('Enter');
    await expect(page).toHaveURL(/gallery-search=roses/);
    await gallery.searchField.fill('tulips');
    await gallery.searchField.press('Enter');
    await expect(page).toHaveURL(/gallery-search=tulips/);

    await page.goBack();

    await expect(page).toHaveURL(/gallery-search=roses/);
    await expect(gallery.searchField).toHaveValue('roses');
  });

  test('shows the address\'s page in the page field after Back between two pages sent with Enter', async ({page}) => {
    const gallery = await pageThreeSentFromPageTwo(page);
    await gallery.pageNumber.fill('4');
    await gallery.pageNumber.press('Enter');
    await expect(gallery.count).toHaveText(/^Page 4 of /);

    await page.goBack();

    await expect(page).toHaveURL(/[?&]gallery-page=3(&|$)/);
    await expect(gallery.pageNumber).toHaveValue('3');
  });

  test('keeps the focus on the number per page when the reader tabs there straight after going to a page with Enter', async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.answerEveryWallFromTheRecording();
    await page.goto('gallery/?gallery-tab=vam');
    await siteFrame(page).hydrated();
    await gallery.pageNumber.fill('2');

    await gallery.pageNumber.press('Enter');
    await page.keyboard.press('Tab');

    await expect(page).toHaveURL(/gallery-page=2/);
    await expect(gallery.pageSize).toBeFocused();
  });

  test('leaves the focus where the reader moved it when the museum answer moves the page sent', async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.answerEveryWallFromTheRecording();
    const {asked, hang} = await gallery.holdTheWall();
    await page.goto('gallery/?gallery-tab=vam');
    await siteFrame(page).hydrated();
    await asked;
    await gallery.pageNumber.fill('99999');
    await gallery.pageNumber.press('Enter');
    await expect(page).toHaveURL(/gallery-page=99999/);
    await gallery.searchField.focus();

    hang();

    await expect(gallery.count).toHaveText(/ of 1,247$/);
    await expect(gallery.searchField).toBeFocused();
  });

  test('shows the page it went to in the page field after Enter', async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.answerEveryWallFromTheRecording();
    await page.goto('gallery/?gallery-tab=vam');
    await siteFrame(page).hydrated();
    await gallery.pageNumber.fill('2');

    await gallery.pageNumber.press('Enter');

    await expect(page).toHaveURL(/[?&]gallery-page=2(&|$)/);
    await expect(gallery.pageNumber).toHaveValue('2');
  });

  test('lands at the top of the page it goes to from the page field', {tag: ['@chromium', '@firefox', '@webkit', '@serverRendered']}, async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.hangPageOneOnEveryPage();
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

    // Firefox stops on the scrolling main before what it holds
    await tabsTo(page, gallery.firstDoor, {within: 2});

    await expect(gallery.firstDoor).toBeFocused();
  });
});

test.describe('a reader on a phone, while another museum has not answered', {tag: '@iPhone'}, () => {
  test('shows one loading bar until the wall\'s first piece, then none while the piece waits for its picture', async ({page}) => {
    const gallery = galleryPage(page);
    await gallery.holdTheArtInstitute();
    const wall = await gallery.holdTheWall();
    await gallery.holdEveryPicture();
    await page.goto('gallery?gallery-tab=vam');
    await wall.asked;
    await expect(gallery.loadingBars).toHaveCount(1);

    wall.hang();

    await expect(gallery.loadingSignOn(gallery.firstPiece)).toBeVisible();
    await expect(gallery.loadingBars).toHaveCount(0);
  });
});
