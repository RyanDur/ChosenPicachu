import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {arrivalPatience, boxOf, chessDashboard, chessGame, feedbackOn, galleryPage, gameChat, github, openAChessGame, playerSeat, readersText, recordPage as theRecord, scrolling, siteFrame, standInGames, standInLichess, tablesDemo, threeItemsFigure, usersPage, stackingQuestion, zIndexTab} from './__test_support';

test.use({
  launchOptions: [({browserName}, use, {project}) =>
    use(readersText.setTo(24, {browserName, headless: project.use.headless ?? true})), {scope: 'worker'}]
});

const smallPhone = {width: 240, height: 500};
const smallPhoneSideways = {width: 480, height: 240};

test('a reader whose browser text is half again as large opens the menu on Home on an upright tablet and follows Record', {tag: '@iPadUpright'}, async ({page}) => {
  const site = siteFrame(page);
  await page.goto('');
  await site.hydrated();

  await expect(site.menu).toBeVisible();
  await site.menu.tap();
  await site.railLink('Record').tap();

  await expect(page).toHaveURL(/\/ChosenPicachu\/record\/(\?|$)/);
});

test('a reader whose browser text is half again as large taps the message box in Feedback on a small phone and writes in it', {tag: ['@iPhone', '@firefox']}, async ({page}) => {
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

test('a reader whose browser text is half again as large scrolls down to Send in Feedback on a small phone, and sends a note', {tag: '@firefox'}, async ({page}) => {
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

test('a reader whose browser text is half again as large has nothing to scroll to sideways on a small phone, on any of ten pages', async ({page}) => {
  const site = siteFrame(page);
  await page.setViewportSize(smallPhone);

  await test.step('Join the past', async () => {
    await page.goto('demos/charts/join-the-past/');
    await site.hydrated();

    expect.soft(await scrolling.leftBeside(page)).toBe(0);
  });

  await test.step('the workspace', async () => {
    await page.goto('demos/charts/the-workspace/');
    await site.hydrated();

    expect.soft(await scrolling.leftBeside(page)).toBe(0);
  });

  await test.step('the sketch of the table', async () => {
    await page.goto('demos/tables/the-sketch/');
    await site.hydrated();

    expect.soft(await scrolling.leftBeside(page)).toBe(0);
  });

  await test.step('the dialog', async () => {
    await page.goto('demos/z-index/a-modal-with-the-dialog-element/');
    await site.hydrated();

    expect.soft(await scrolling.leftBeside(page)).toBe(0);
  });

  await test.step('the Structure tab of Practice', async () => {
    await page.goto('practice/structure/');
    await site.hydrated();

    expect.soft(await scrolling.leftBeside(page)).toBe(0);
  });

  await test.step('the Presentation tab of Practice', async () => {
    await page.goto('practice/presentation/');
    await site.hydrated();

    expect.soft(await scrolling.leftBeside(page)).toBe(0);
  });

  await test.step('the menu and its banner, with a story open', async () => {
    await page.goto('demos/z-index/lets-build-this-feature/');
    await site.hydrated();

    expect.soft(await scrolling.leftBeside(page)).toBe(0);

    const story = 'The user can have multiple banners';
    await zIndexTab(page).opensTheStory(story);

    await expect(zIndexTab(page).startingPlaceIn(story)).toBeVisible();
    expect.soft(await scrolling.leftBeside(page)).toBe(0);
  });

  await test.step('why a fixed banner still loses, with its answer open', async () => {
    const asking = stackingQuestion(page);
    await page.goto('demos/z-index/why-a-fixed-banner-still-loses/');
    await site.hydrated();

    await asking.summary.click();

    await expect(asking.answer).toBeVisible();
    expect.soft(await scrolling.leftBeside(page)).toBe(0);
  });

  await test.step('the record, with its research and a fuller story open', async () => {
    const record = theRecord(page);
    const moment = record.moment('Authors need control of the look');
    await page.goto('record/');
    await site.hydrated();

    await record.opensTheResearch();

    await expect(record.structureResearch).toBeVisible();
    expect.soft(await scrolling.leftBeside(page)).toBe(0);

    await record.fullerStoryOf(moment).click();

    await expect(record.fullerStoryTold(moment)).toBeVisible();
    expect.soft(await scrolling.leftBeside(page)).toBe(0);
  });

  await test.step('the gallery’s wall, with a long word in its titles', async () => {
    const gallery = galleryPage(page);
    await gallery.titleEveryUntitledWork('Wandsworth-Featherstonehaugh');
    await page.goto('gallery/?gallery-tab=vam');
    await site.hydrated();

    await expect(gallery.firstPiece).toHaveAccessibleName(/Wandsworth-Featherstonehaugh/);
    expect.soft(await scrolling.leftBeside(page)).toBe(0);
  });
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

test('a reader whose browser text is half again as large sees the last of the three items whole on a small phone', async ({page}) => {
  const list = threeItemsFigure(page, 'The list that takes a drop');
  await page.setViewportSize(smallPhone);
  await page.goto('demos/drag-and-drop/where-it-may-land/');
  await siteFrame(page).hydrated();

  await list.first.scrollIntoViewIfNeeded();

  await expect(list.last).toBeInViewport({ratio: 0.99});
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

test('a reader whose browser text is half again as large sets the chess clock on a small phone, where the unit stands under its number', async ({page}) => {
  await page.setViewportSize(smallPhone);
  await chessDashboard.opens(page);

  await chessDashboard.opensTheClockSetting(page);

  const number = await boxOf(chessDashboard.startingTime(page), 'the clock has no number');
  const unit = await boxOf(chessDashboard.startingUnit(page), 'the number has no unit');
  expect(unit.y).toBeGreaterThanOrEqual(number.y + number.height);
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
