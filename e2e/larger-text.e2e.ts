import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {partsPanel} from './__test_support/parts-panel';
import {arrivalPatience, boxOf, chartsPage, chessDashboard, chessGame, demosPage, feedbackOn, galleryPage, gameChat, github, landingList, madeUpFeed, openAChessGame, playerSeat, practicePage, readersText, recordPage as theRecord, scrolling, siteFrame, standInGames, standInLichess, tablesDemo, usersPage, whichCardIsOnTop, zIndexTab} from './__test_support';
import {pages} from './pages';

test.use({
  launchOptions: [({browserName}, use, {project}) =>
    use(readersText.setTo(24, {browserName, headless: project.use.headless ?? true}).orElse({})), {scope: 'worker'}]
});

test.skip(({browserName}) => browserName === 'webkit', readersText.webKitSkipReason);

const smallPhone = {width: 240, height: 500};
const smallPhoneSideways = {width: 480, height: 240};

const homePage = {link: 'Home', address: /\/ChosenPicachu\/(\?|$)/};
const recordPage = {link: 'Record', address: /\/ChosenPicachu\/record\/(\?|$)/};

for (const {name, path} of pages) {
  const away = path === '' ? recordPage : homePage;
  test(`a reader whose browser text is half again as large opens the menu on ${name} on an upright tablet and follows ${away.link}`, {tag: '@iPadUpright'}, async ({page}) => {
    const site = siteFrame(page);
    await page.goto(path);
    await site.hydrated();

    await expect(site.menu).toBeVisible();
    await site.menu.tap();
    await site.railLink(away.link).tap();

    await expect(page).toHaveURL(away.address);
  });
}

test('a reader whose browser text is half again as large taps the message box in Feedback on a small phone and writes in it', {tag: '@iPhone'}, async ({page}) => {
  await github.answers(page);
  const feedback = feedbackOn(page);
  await page.setViewportSize({width: 240, height: 568});
  await page.goto('');
  await siteFrame(page).hydrated();
  await feedback.open.tap();
  await feedback.reach.tap();

  await feedback.words.tap();

  await expect(feedback.words).toBeFocused();
  await page.keyboard.type('The sort menu hides behind the header.');
  await expect(feedback.words).toHaveValue('The sort menu hides behind the header.');
});

test('a reader whose browser text is half again as large has Send in view as Feedback opens, in a window with room for two lines of the note but not five', async ({page}) => {
  await github.answers(page);
  const feedback = feedbackOn(page);
  await page.setViewportSize({width: 375, height: 720});
  await page.goto('');
  await siteFrame(page).hydrated();

  await feedback.open.click();

  await expect(feedback.words).toBeFocused();
  await expect(feedback.send).toBeInViewport({ratio: 1});
});

test('a reader whose browser text is half again as large scrolls down to Send in Feedback on a small phone, and sends a note', async ({page}) => {
  await github.answers(page);
  const feedback = feedbackOn(page);
  await page.setViewportSize({width: 240, height: 568});
  await page.goto('');
  await siteFrame(page).hydrated();
  await feedback.open.click();
  await feedback.words.fill('The sort menu hides behind the header.');

  await feedback.scrollsToTheFoot();

  await expect(feedback.send).toBeInViewport({ratio: 1});
  await feedback.send.click();
  await expect(feedback.noteOnGitHub).toBeVisible();
});

test('a reader whose browser text is half again as large scrolls down to Send in Feedback on a small phone held sideways, and sends a note', async ({page}) => {
  await github.answers(page);
  const feedback = feedbackOn(page);
  await page.setViewportSize(smallPhoneSideways);
  await page.goto('');
  await siteFrame(page).hydrated();
  await feedback.open.click();
  await feedback.words.fill('The sort menu hides behind the header.');

  await feedback.scrollsToTheFoot();

  await expect(feedback.send).toBeInViewport({ratio: 1});
  await feedback.send.click();
  await expect(feedback.noteOnGitHub).toBeVisible();
});

test('a reader whose browser text is half again as large has nothing to scroll to sideways on Join the past', async ({page}) => {
  await page.setViewportSize({width: 440, height: 900});
  await page.goto('demos/charts/join-the-past/');
  await siteFrame(page).hydrated();

  expect(await scrolling.leftBeside(page)).toBe(0);
});

test('a reader whose browser text is half again as large has nothing to scroll to sideways on a far page of the gallery', async ({page}) => {
  const gallery = galleryPage(page);
  await gallery.answerEveryWallFromTheRecording();
  await page.setViewportSize({width: 320, height: 700});
  await page.goto('gallery/?gallery-tab=vam&gallery-page=1000');
  await siteFrame(page).hydrated();
  await expect(gallery.count).toHaveText(/^Page 1,000 of /);

  expect(await scrolling.leftBeside(page)).toBe(0);
});

test('a reader whose browser text is half again as large has nothing to scroll to sideways on the gallery’s wall on a small phone', async ({page}) => {
  const gallery = galleryPage(page);
  await gallery.titleEveryUntitledWork('Wandsworth-Featherstonehaugh');
  await page.setViewportSize(smallPhone);
  await page.goto('gallery/?gallery-tab=vam');
  await siteFrame(page).hydrated();
  await expect(gallery.firstPiece).toHaveAccessibleName(/Wandsworth-Featherstonehaugh/);

  expect(await scrolling.leftBeside(page)).toBe(0);
});

test('a reader whose browser text is half again as large meets a museum’s name that takes more lines in the gallery’s header on a small phone', async ({page}) => {
  const name = galleryPage(page).museumInTheHeader('The Art Institute of Chicago');
  await page.setViewportSize({width: 560, height: 700});
  await page.goto('gallery/?gallery-tab=aic&gallery-search=roses');
  await siteFrame(page).hydrated();
  const {height: onOneLine} = await boxOf(name, 'the header has no museum in it');

  await page.setViewportSize({width: 320, height: 700});

  await expect.poll(async () => (await boxOf(name, 'the header has no museum in it')).height).toBeGreaterThan(onOneLine);
});

test('a reader whose browser text is half again as large meets a gallery piece’s title above the search on a small phone', {tag: '@iPhone'}, async ({page}) => {
  const site = siteFrame(page);
  await page.setViewportSize(smallPhone);
  await page.goto('gallery/O9138?gallery-tab=vam');
  await site.hydrated();
  await expect(site.title).toHaveText('Great Bed of Ware');

  const title = await boxOf(site.title, 'the page has no title');
  const search = await boxOf(galleryPage(page).searchInTheHeader, 'the header has no search in it');

  expect(title.y + title.height).toBeLessThanOrEqual(search.y);
});

test('a reader whose browser text is half again as large follows Clone in the actions of the last row but one on a small phone, all of it in the window', async ({page}) => {
  const users = usersPage(page);
  await page.setViewportSize(smallPhone);
  await page.goto('users/');
  await expect(users.firstInTheRoster).toBeVisible({timeout: arrivalPatience});
  const cloned = await users.lastRowButOneName.textContent();
  await users.goesToTheFoot();
  await expect.poll(() => scrolling.leftBelow(page)).toBe(0);

  await users.opensTheLastRowButOnesActions();

  await expect(users.cloneInTheOpenActions).toBeInViewport({ratio: 0.99});
  await users.cloneInTheOpenActions.click();
  await expect.poll(() => users.shownName()).toBe(cloned);
});

test('a reader whose browser text is half again as large opens the gallery on a small phone held sideways, and no bar lies over its settings button', async ({page}) => {
  const gallery = galleryPage(page);
  await page.setViewportSize(smallPhoneSideways);
  await page.goto('gallery/?gallery-tab=vam');
  await siteFrame(page).hydrated();
  await expect(gallery.count).toHaveText(/^Page 1 of /);

  await expect.poll(() => gallery.isClearOfTheBars(gallery.settings)).toBe(true);
});

test('a reader whose browser text is half again as large chooses a museum from a field that stands under its label on a small phone', async ({page}) => {
  const gallery = galleryPage(page);
  await page.setViewportSize({width: 320, height: 700});
  await page.goto('gallery/?gallery-tab=vam');
  await gallery.openSettings();

  await gallery.museum.selectOption({label: 'Harvard Art Museums'});

  await expect(gallery.museumInTheHeader('Harvard Art Museums')).toBeVisible();
  const label = await boxOf(gallery.museumLabel, 'the museum field has no label');
  const field = await boxOf(gallery.museum, 'the settings have no museum field');
  expect(field.y).toBeGreaterThanOrEqual(label.y + label.height);
});

test('a reader whose browser text is half again as large reads the whole label of the gallery settings’ Per page field in a small window', async ({page}) => {
  const gallery = galleryPage(page);
  await page.setViewportSize({width: 240, height: 300});
  await page.goto('gallery/?gallery-tab=vam');
  await gallery.openSettings();

  const {height: onOneLine} = await boxOf(gallery.pageLabel, 'the Page field has no label');
  const perPage = await boxOf(gallery.perPageLabel, 'the Per page field has no label');

  expect(perPage.height).toBeGreaterThan(onOneLine);
});

test('a reader whose browser text is half again as large, with the parts hidden on an upright phone, scrolls to the chart, and the bar has scrolled away', async ({page}) => {
  await page.setViewportSize({width: 375, height: 667});
  await page.goto('demos/charts/?demos-parts=hidden');
  await siteFrame(page).hydrated();
  await expect(partsPanel(page).showParts).toBeVisible();
  const chart = chartsPage(page).drawingOfTheClosingPrices;

  await chart.scrollIntoViewIfNeeded();

  await expect(chart).toBeInViewport();
  await expect(partsPanel(page).showParts).not.toBeInViewport();
});

test('a reader whose browser text is half again as large reads the longest word of a Practice caption whole on a small phone', async ({page}) => {
  await page.setViewportSize({width: 240, height: 500});
  await page.goto('practice/presentation/');
  await siteFrame(page).hydrated();
  const practice = practicePage(page);
  const drawing = practice.figure(/^Where a rule lives\./);

  const word = await boxOf(practice.wordIn(drawing, 'DragSortableTable'), 'the caption has lost its longest word');
  const figure = await boxOf(drawing, 'the drawing is not on the page');

  expect(word.x + word.width).toBeLessThanOrEqual(figure.x + figure.width);
});

test('a reader whose browser text is half again as large has nothing to scroll to sideways on the Structure tab of Practice on a small phone', async ({page}) => {
  await page.setViewportSize({width: 240, height: 500});
  await page.goto('practice/structure/');
  await siteFrame(page).hydrated();

  expect(await scrolling.leftBeside(page)).toBe(0);
});

test('a reader whose browser text is half again as large has nothing to scroll to sideways on the Presentation tab of Practice on a small phone', async ({page}) => {
  await page.setViewportSize({width: 240, height: 500});
  await page.goto('practice/presentation/');
  await siteFrame(page).hydrated();

  expect(await scrolling.leftBeside(page)).toBe(0);
});

test('a reader whose browser text is half again as large meets a page title that takes more lines on a small phone', async ({page}) => {
  const site = siteFrame(page);
  await page.setViewportSize({width: 440, height: 500});
  await page.goto('practice/presentation/');
  await site.hydrated();
  const {height: onOneLine} = await boxOf(site.title, 'the page has no title');

  await page.setViewportSize(smallPhone);

  await expect.poll(async () => (await boxOf(site.title, 'the page has no title')).height).toBeGreaterThan(onOneLine);
});

test('a reader whose browser text is half again as large has nothing to scroll to sideways where a tutorial builds the menu and its banner, on a small phone', async ({page}) => {
  await page.setViewportSize(smallPhone);
  await page.goto('demos/z-index/lets-build-this-feature/');
  await siteFrame(page).hydrated();

  expect(await scrolling.leftBeside(page)).toBe(0);
});

test('a reader whose browser text is half again as large has nothing to scroll to sideways beside the dialog on a small phone', async ({page}) => {
  await page.setViewportSize(smallPhone);
  await page.goto('demos/z-index/a-modal-with-the-dialog-element/');
  await siteFrame(page).hydrated();

  expect(await scrolling.leftBeside(page)).toBe(0);
});

test('a reader whose browser text is half again as large finds what the feed’s newest message is under the message on a small phone', async ({page}) => {
  const feed = madeUpFeed(page);
  await page.setViewportSize(smallPhone);
  await page.goto('demos/charts/open-a-socket/?demos-connection=closed');
  await siteFrame(page).hydrated();

  expect(await feed.whatTheNewestIsStarts()).toBeGreaterThanOrEqual(await feed.newestMessageEnds());
});

test('a reader whose browser text is half again as large has nothing to scroll to sideways beside the sketch of the table on a small phone', async ({page}) => {
  await page.setViewportSize(smallPhone);
  await page.goto('demos/tables/the-sketch/');
  await siteFrame(page).hydrated();

  expect(await scrolling.leftBeside(page)).toBe(0);
});

test('a reader whose browser text is half again as large moves the sketch of the table along with the arrow keys to its last measure on a small phone', async ({page}) => {
  const {sketch, sketchedMeasure} = tablesDemo(page);
  await page.setViewportSize(smallPhone);
  await page.goto('demos/tables/the-sketch/');
  await siteFrame(page).hydrated();
  await sketchedMeasure('trades').scrollIntoViewIfNeeded();
  await expect(sketchedMeasure('change')).not.toBeInViewport();

  await sketch.focus();

  await expect(async () => {
    await page.keyboard.press('ArrowRight');
    await expect(sketchedMeasure('change')).toBeInViewport({ratio: 0.9, timeout: 100});
  }).toPass();
});

test('a reader whose browser text is half again as large has nothing to scroll to sideways beside the workspace on a small phone', async ({page}) => {
  await page.setViewportSize(smallPhone);
  await page.goto('demos/charts/the-workspace/');
  await siteFrame(page).hydrated();

  expect(await scrolling.leftBeside(page)).toBe(0);
});

test('a reader whose browser text is half again as large reads the whole name of a listing’s file on a small phone', async ({page}) => {
  const {listingHeading, fileOnGitHub} = demosPage(page);
  await page.setViewportSize(smallPhone);
  await page.goto('demos/accordions/');
  await siteFrame(page).hydrated();

  await listingHeading('HTML · the exhibit’s source').scrollIntoViewIfNeeded();

  await expect(fileOnGitHub('Accordions/ExclusiveHtmlAlone.tsx')).toBeInViewport({ratio: 0.99});
});

test('a reader whose browser text is half again as large opens the record’s research on a small phone and has nothing to scroll to sideways', async ({page}) => {
  await page.setViewportSize(smallPhone);
  await page.goto('record/');
  await siteFrame(page).hydrated();

  await theRecord(page).opensTheResearch();

  await expect(theRecord(page).structureResearch).toBeVisible();
  expect(await scrolling.leftBeside(page)).toBe(0);
});

test('a reader whose browser text is half again as large sees the last of the three items whole on a small phone', async ({page}) => {
  const {firstItem, lastItem} = landingList(page, 'The list that takes a drop');
  await page.setViewportSize(smallPhone);
  await page.goto('demos/drag-and-drop/where-it-may-land/');
  await siteFrame(page).hydrated();

  await firstItem.scrollIntoViewIfNeeded();

  await expect(lastItem).toBeInViewport({ratio: 0.99});
});

test('a reader whose browser text is half again as large reads the whole note under a listing’s code on a small phone', async ({page}) => {
  const note = demosPage(page).noteUnderItsCode(/^Hides the drawing from screen readers\./);
  await page.setViewportSize(smallPhone);
  await page.goto('demos/charts/');
  await siteFrame(page).hydrated();

  await note.scrollIntoViewIfNeeded();

  await expect(note).toBeInViewport({ratio: 0.99});
});

test('a reader whose browser text is half again as large opens a fuller story in the record on a small phone and has nothing to scroll to sideways', async ({page}) => {
  const record = theRecord(page);
  const moment = record.moment('Authors need control of the look');
  await page.setViewportSize(smallPhone);
  await page.goto('record/');
  await siteFrame(page).hydrated();

  await record.fullerStoryOf(moment).click();

  await expect(record.fullerStoryTold(moment)).toBeVisible();
  expect(await scrolling.leftBeside(page)).toBe(0);
});

test('a reader whose browser text is half again as large opens a story of the menu and its banner on a small phone and has nothing to scroll to sideways', async ({page}) => {
  const story = 'The user can have multiple banners';
  await page.setViewportSize(smallPhone);
  await page.goto('demos/z-index/lets-build-this-feature/');
  await siteFrame(page).hydrated();

  await zIndexTab(page).opensTheStory(story);

  await expect(zIndexTab(page).startingPlaceIn(story)).toBeVisible();
  expect(await scrolling.leftBeside(page)).toBe(0);
});

test('a reader whose browser text is half again as large opens the answer to which card is on top on a small phone and has nothing to scroll to sideways', async ({page}) => {
  const asking = whichCardIsOnTop(page);
  await page.setViewportSize(smallPhone);
  await page.goto('demos/z-index/why-a-fixed-banner-still-loses/');
  await siteFrame(page).hydrated();

  await asking.summary.click();

  await expect(asking.answer).toBeVisible();
  expect(await scrolling.leftBeside(page)).toBe(0);
});

test('a reader whose browser text is half again as large meets a chess clock whose words take more lines on a small phone', async ({page}) => {
  const words = chessDashboard.clockInWords(page);
  await page.setViewportSize({width: 440, height: 500});
  await chessDashboard.opens(page);
  const {height: onOneLine} = await boxOf(words, 'the clock says nothing');

  await page.setViewportSize(smallPhone);

  await expect.poll(async () => (await boxOf(words, 'the clock says nothing')).height).toBeGreaterThan(onOneLine);
});

test('a reader whose browser text is half again as large sets the chess clock on a small phone, where the unit stands under its number', async ({page}) => {
  await page.setViewportSize(smallPhone);
  await chessDashboard.opens(page);

  await chessDashboard.opensTheClockSetting(page);

  const number = await boxOf(chessDashboard.startingTime(page), 'the clock has no number');
  const unit = await boxOf(chessDashboard.startingUnit(page), 'the number has no unit');
  expect(unit.y).toBeGreaterThanOrEqual(number.y + number.height);
});

test('a reader whose browser text is half again as large meets a postal code’s label that takes more lines on a small phone', async ({page}) => {
  const label = usersPage(page).homePostalLabel;
  await page.setViewportSize({width: 440, height: 500});
  await page.goto('users/');
  await siteFrame(page).hydrated();
  const {height: onOneLine} = await boxOf(label, 'the postal code has no label');

  await page.setViewportSize(smallPhone);

  await expect.poll(async () => (await boxOf(label, 'the postal code has no label')).height).toBeGreaterThan(onOneLine);
});

test('a reader whose browser text is half again as large makes a pawn a knight on a small phone held sideways', async ({page}) => {
  await page.setViewportSize(smallPhoneSideways);
  await openAChessGame(page);

  await chessGame.whiteReachesTheLastRow(page);

  await expect(chessGame.promotionChoice(page, 'Knight')).toBeInViewport({ratio: 0.99});
  await chessGame.promotionChoice(page, 'Knight').click();
  await expect(chessGame.piece(page, 'b8, white knight')).toBeVisible();
});

test('a reader whose browser text is half again as large writes to their opponent on a small phone held sideways', async ({page, context}) => {
  await page.setViewportSize(smallPhoneSideways);
  await standInLichess.answersFor(context, 'Ryan_D');
  await standInGames.opensFor(context, {opponent: 'person'});
  await standInGames.listsOneGoing(context, 'person');
  await chessDashboard.opens(page);
  await playerSeat.signsIn(page);
  await chessDashboard.goesOnWithTheirGame(page);

  await gameChat.types(page, 'good luck');
  await gameChat.sends(page);

  await expect(gameChat.linesWith(page, 'iris_mori')).toHaveText([/you\s*good luck/]);
});
