import {expect, type Page} from '@playwright/test';
import {test} from './__test_support/journey';
import AxeBuilder from '@axe-core/playwright';
import {HtmlValidate} from 'html-validate';
import {pages} from './pages';
import {
  chartsPage, chessDashboard, chessGame, devices, friendsTab, gameChat, hydration, playerSeat, recordPage, scrolling,
  siteFrame, standInChallenges, standInFriends, standInGames, standInLichess, violationsOf, waitingForYou, wheel
} from './__test_support';

const standards = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

const validator = new HtmlValidate({
  extends: ['html-validate:recommended'],
  rules: {
    'attribute-boolean-style': 'off',
    'attribute-empty-style': 'off',
    'no-trailing-whitespace': 'off',
    'no-inline-style': 'off',
    'form-dup-name': ['error', {shared: ['radio', 'checkbox']}],
    'no-missing-references': 'error',
    // React's server render names its own script _R_, and HTML asks only that an id hold no space
    'valid-id': ['error', {relaxed: true}]
  }
});

for (const {name, path, ready, loaded} of pages) {
  test(`the ${name} page has no accessibility violations`, async ({page}) => {
    await page.goto(path);
    await expect(siteFrame(page).readyPart(ready)).toBeVisible({timeout: 30_000});
    if (loaded) await expect(loaded(page)).toBeVisible({timeout: 30_000});

    const results = await new AxeBuilder({page}).withTags(standards).analyze();

    expect(violationsOf(results)).toEqual([]);
  });
}

test('the page of the part Move a column has no accessibility violations before its script runs', {tag: '@serverRendered'}, async ({page}) => {
  await hydration(page).holdBack('demos/tables/column/');
  await page.goto('demos/tables/column/');
  await expect(siteFrame(page).readyPart('main')).toBeVisible();

  const results = await new AxeBuilder({page}).withTags(standards).analyze();

  expect(violationsOf(results)).toEqual([]);
});

test('signing in and out with Lichess has no accessibility violations', async ({page, context}) => {
  await standInLichess.answersFor(context, 'Ryan_D');
  await chessDashboard.opens(page);
  await playerSeat.opener(page).click();
  await expect(playerSeat.dialog(page)).toBeVisible();

  const dialog = await new AxeBuilder({page}).withTags(standards).analyze();

  await playerSeat.goesOn(page);
  await standInLichess.saysYes(page);
  await playerSeat.account(page).click();
  await expect(playerSeat.signOutButton(page)).toBeVisible();

  const menu = await new AxeBuilder({page}).withTags(standards).analyze();

  await playerSeat.signOutButton(page).click();
  await expect(playerSeat.opener(page)).toBeFocused();

  const signedOut = await new AxeBuilder({page}).withTags(standards).analyze();

  expect(violationsOf(dialog)).toEqual([]);
  expect(violationsOf(menu)).toEqual([]);
  expect(violationsOf(signedOut)).toEqual([]);
});

test('a player’s own boards and the anonymous ones have no accessibility violations', async ({page, context}) => {
  await standInLichess.answersFor(context, 'Ryan_D');
  await chessDashboard.signsInWithAnAnonymousBoard(page);
  await chessDashboard.copiesToTheirBoards(page);
  await expect(chessDashboard.boards(page, 'Your boards')).toHaveCount(1);
  // axe's target-size rule counts a control the press's scroll leaves part-way under the sticky tab bar as too small
  await wheel.toTheTop(page);
  await expect.poll(() => scrolling.documentY(page)).toBe(0);

  const results = await new AxeBuilder({page}).withTags(standards).analyze();

  expect(violationsOf(results)).toEqual([]);
});

test('the players someone follows have no accessibility violations', async ({page, context}) => {
  await standInLichess.answersFor(context, 'Ryan_D');
  await standInFriends.mayNotBeRead(context);
  await friendsTab.opensSignedIn(page);
  await expect(friendsTab.approval(page)).toBeVisible();

  const asking = await new AxeBuilder({page}).withTags(standards).analyze();

  await standInFriends.follows(context, standInFriends.manyOf(23));
  await friendsTab.approval(page).click();
  await standInLichess.saysYes(page);
  await expect(friendsTab.row(page, 'dara_lynch')).toContainText('last year');

  const listed = await new AxeBuilder({page}).withTags(standards).analyze();

  expect(violationsOf(asking)).toEqual([]);
  expect(violationsOf(listed)).toEqual([]);
});

test('the players someone follows have no accessibility violations on a phone', async ({page, context}) => {
  await page.setViewportSize(devices.iPhone.viewport);
  await standInLichess.answersFor(context, 'Ryan_D');
  await standInFriends.follows(context, standInFriends.manyOf(23));
  await friendsTab.opensSignedIn(page);
  await expect(friendsTab.row(page, 'marco_egret')).toContainText('playing');

  const results = await new AxeBuilder({page}).withTags(standards).analyze();

  expect(violationsOf(results)).toEqual([]);
});

test('players found on Lichess have no accessibility violations', async ({page, context}) => {
  await standInLichess.answersFor(context, 'Ryan_D');
  await standInFriends.follows(context, standInFriends.manyOf(23));
  await standInFriends.canFind(context, [{name: 'iris_moreau', rapid: 1552}]);
  await friendsTab.opensSignedIn(page);
  await friendsTab.field(page).fill('iris');
  await expect(friendsTab.row(page, 'iris_moreau')).toContainText('1552');

  const found = await new AxeBuilder({page}).withTags(standards).analyze();

  expect(violationsOf(found)).toEqual([]);
});

test('a challenge waiting, and the reasons to decline it, have no accessibility violations',
  async ({page, context}) => {
    await standInLichess.answersFor(context, 'Ryan_D');
    await standInChallenges.waitsFor(context);
    await chessDashboard.opens(page);
    await playerSeat.signsIn(page);
    await expect(waitingForYou.region(page)).toBeVisible();

    const waiting = await new AxeBuilder({page}).withTags(standards).analyze();

    await waitingForYou.withAReason(page).click();
    await expect(waitingForYou.reason(page, 'Not now, maybe later')).toBeVisible();

    const reasons = await new AxeBuilder({page}).withTags(standards).analyze();

    expect(violationsOf(waiting)).toEqual([]);
    expect(violationsOf(reasons)).toEqual([]);
  });

test('a game against the computer has no accessibility violations', async ({page, context}) => {
  await standInLichess.answersFor(context, 'Ryan_D');
  await standInGames.opensFor(context);
  await page.goto(standInGames.address);
  await expect(chessGame.asksToSignIn(page)).toBeVisible();

  const signedOut = await new AxeBuilder({page}).withTags(standards).analyze();

  await playerSeat.openerInTheHeader(page).click();
  await playerSeat.goesOn(page);
  await standInLichess.saysYes(page);
  await expect(chessGame.board(page)).toBeVisible();

  const open = await new AxeBuilder({page}).withTags(standards).analyze();

  expect(violationsOf(signedOut)).toEqual([]);
  expect(violationsOf(open)).toEqual([]);
});

test('a game against a person has no accessibility violations with lines in its chat', async ({page, context}) => {
  await standInLichess.answersFor(context, 'Ryan_D');
  const game = await standInGames.opensFor(context, {opponent: 'person'});
  game.says('hi');
  game.says('good luck');
  await standInGames.listsOneGoing(context, 'person');
  await chessDashboard.opens(page);
  await playerSeat.signsIn(page);
  await chessDashboard.goesOnWithTheirGame(page);
  await expect(gameChat.linesWith(page, 'iris_mori')).toHaveCount(2);

  const results = await new AxeBuilder({page}).withTags(standards).analyze();

  expect(violationsOf(results)).toEqual([]);
});

test('the record has no accessibility violations with its folds open', async ({page}) => {
  const record = recordPage(page);
  await page.goto('record/');
  await expect(record.lastTimelineStory).toBeVisible();
  await record.opensTheResearch();

  const found = violationsOf(await new AxeBuilder({page}).withTags(standards).analyze());
  for (const story of await record.everyTimelineStory()) {
    await record.fullerStoryOf(story).click();
    found.push(...violationsOf(
      await new AxeBuilder({page}).include(record.timelineScope).withTags(standards).analyze()
    ));
  }

  expect(found).toEqual([]);
});

for (const {name, path, ready, loaded} of pages) {
  test(`the ${name} page is conforming html`, async ({page}) => {
    await page.goto(path);
    await expect(siteFrame(page).readyPart(ready)).toBeVisible({timeout: 30_000});
    if (loaded) await expect(loaded(page)).toBeVisible({timeout: 30_000});

    const report = await validator.validateString(await page.content());

    expect(report.results.flatMap(result => result.messages.map(message =>
      `${message.ruleId}: ${message.message} [${message.selector}]`
    ))).toEqual([]);
  });
}

const thePriceCardHasNoViolations = async (page: Page, prices: number[], sign: RegExp): Promise<void> => {
  const charts = chartsPage(page);
  await charts.scriptedMarket(prices);
  await page.goto('demos/charts/the-workspace/');

  await expect(charts.priceDelta).toBeVisible({timeout: 30_000});
  await expect(charts.priceDelta).toHaveText(sign);

  const results = await new AxeBuilder({page}).include(await charts.priceCardScope()).withTags(standards).analyze();

  expect(violationsOf(results)).toEqual([]);
};

test('the rising price card has no accessibility violations', ({page}) => thePriceCardHasNoViolations(page, [50000, 50100], /^\+/));

test('the falling price card has no accessibility violations', ({page}) => thePriceCardHasNoViolations(page, [50100, 50000], /^-/));
