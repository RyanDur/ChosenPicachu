import {maybe} from '@ryandur/sand';
import {expect, type Page} from '@playwright/test';
import {test} from './__test_support/journey';
import AxeBuilder from '@axe-core/playwright';
import {HtmlValidate} from 'html-validate';
import {pages} from './pages';
import type {Finding} from './__test_support/axeViolations';
import {
  arrivalPatience, chartsPage, chessDashboard, chessGame, devices, friendsTab, gameChat, hydration, playerSeat,
  recordPage, documentScroll, siteFrame, standInChallenges, standInFriends, standInGames, standInLichess,
  axeViolations, waitingChallengeList, wheel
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

type Scope = {readonly within?: string};

const violations = async (page: Page, {within}: Scope = {}): Promise<Finding[]> => {
  const axe = new AxeBuilder({page}).withTags(standards);
  return axeViolations(await maybe(within).map(scope => axe.include(scope)).orElse(axe).analyze());
};

const htmlFaults = async (page: Page): Promise<string[]> => {
  const {results} = await validator.validateString(await page.content());
  return results.flatMap(({messages}) =>
    messages.map(({ruleId, message, selector}) => `${ruleId}: ${message} [${selector}]`));
};

for (const {name, path, ready, loaded} of pages) {
  test(`the ${name} page is taken over by its script without an error, is conforming html and has no accessibility violations`, async ({page}) => {
    await page.goto(path);
    await expect(siteFrame(page).readyPart(ready)).toBeVisible({timeout: arrivalPatience});
    await expect(siteFrame(page).feedbackDialog, 'the script takes over the page').toBeAttached({timeout: arrivalPatience});
    if (loaded) await expect(loaded(page)).toBeVisible({timeout: arrivalPatience});

    expect.soft(await htmlFaults(page), 'the html is conforming').toEqual([]);
    expect.soft(await violations(page), 'the page has no accessibility violations').toEqual([]);
  });
}

test('the page of the part Move a column has no accessibility violations before its script runs', async ({page}) => {
  await hydration(page).holdBack('demos/tables/column/');
  await page.goto('demos/tables/column/');
  await expect(siteFrame(page).readyPart('main')).toBeVisible();

  expect(await violations(page)).toEqual([]);
});

test('a player signs in with Lichess, looks at the reasons to decline a challenge and signs out, with no accessibility violations on the way', async ({page, context}) => {
  await standInLichess.answersFor(context, 'Ryan_D');
  await standInChallenges.waitsFor(context);
  await chessDashboard.opens(page);

  await test.step('opens the sign-in dialog', async () => {
    await playerSeat.opener(page).click();
    await expect(playerSeat.dialog(page)).toBeVisible();

    expect.soft(await violations(page)).toEqual([]);
  });

  await test.step('comes back signed in to a challenge waiting', async () => {
    await playerSeat.goesOn(page);
    await standInLichess.saysYes(page);
    await expect(waitingChallengeList.region(page)).toBeVisible();

    expect.soft(await violations(page)).toEqual([]);
  });

  await test.step('opens the reasons to decline it', async () => {
    await waitingChallengeList.offerToDeclineWithReason(page).click();
    await expect(waitingChallengeList.reason(page, 'Not now, maybe later')).toBeVisible();

    expect.soft(await violations(page)).toEqual([]);
  });

  await test.step('opens the account menu', async () => {
    await playerSeat.account(page).click();
    await expect(playerSeat.signOutButton(page)).toBeVisible();

    expect.soft(await violations(page)).toEqual([]);
  });

  await test.step('signs out', async () => {
    await playerSeat.signOutButton(page).click();
    await expect(playerSeat.opener(page)).toBeFocused();

    expect.soft(await violations(page)).toEqual([]);
  });
});

test('a player’s own boards and the anonymous ones have no accessibility violations', async ({page, context}) => {
  await standInLichess.answersFor(context, 'Ryan_D');
  await chessDashboard.signsInWithAnonymousBoard(page);
  await chessDashboard.copiesToTheirBoards(page);
  await expect(chessDashboard.boards(page, 'Your boards')).toHaveCount(1);
  // axe's target-size rule counts a control the press's scroll leaves part-way under the sticky tab bar as too small
  await wheel.toTop(page);
  await expect.poll(() => documentScroll.y(page)).toBe(0);

  expect(await violations(page)).toEqual([]);
});

test('a player lets the site read who they follow, reads the list in a wide window and a narrow one, and finds someone new, with no accessibility violations on the way', async ({page, context}) => {
  await standInLichess.answersFor(context, 'Ryan_D');
  await standInFriends.mayNotBeRead(context);
  await friendsTab.opensSignedIn(page);

  await test.step('is asked to let the site read the list', async () => {
    await expect(friendsTab.approval(page)).toBeVisible();

    expect.soft(await violations(page)).toEqual([]);
  });

  await test.step('reads the list', async () => {
    await standInFriends.follows(context, standInFriends.manyOf(23));
    await standInFriends.canFind(context, [{name: 'iris_moreau', rapid: 1552}]);
    await friendsTab.approval(page).click();
    await standInLichess.saysYes(page);
    await expect(friendsTab.row(page, 'dara_lynch')).toContainText('last year');

    expect.soft(await violations(page)).toEqual([]);
  });

  await test.step('reads it in a window as narrow as a phone', async () => {
    await page.setViewportSize(devices.iPhone.viewport);
    await expect(friendsTab.row(page, 'marco_egret')).toContainText('playing');

    expect.soft(await violations(page)).toEqual([]);
  });

  await test.step('finds a player on Lichess, in a wide window again', async () => {
    await page.setViewportSize(devices.desktop.viewport);
    await friendsTab.field(page).fill('iris');
    await expect(friendsTab.row(page, 'iris_moreau')).toContainText('1552');

    expect.soft(await violations(page)).toEqual([]);
  });
});

test('a player signs in to open a game against the computer, with no accessibility violations before it opens or once it has', async ({page, context}) => {
  await standInLichess.answersFor(context, 'Ryan_D');
  await standInGames.opensFor(context);
  await page.goto(standInGames.address);

  await test.step('is asked to sign in', async () => {
    await expect(chessGame.asksToSignIn(page)).toBeVisible();

    expect.soft(await violations(page)).toEqual([]);
  });

  await test.step('signs in, and the game opens', async () => {
    await playerSeat.openerInHeader(page).click();
    await playerSeat.goesOn(page);
    await standInLichess.saysYes(page);
    await expect(chessGame.board(page)).toBeVisible();

    expect.soft(await violations(page)).toEqual([]);
  });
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

  expect(await violations(page)).toEqual([]);
});

test('the record has no accessibility violations with its folds open', async ({page}) => {
  const record = recordPage(page);
  await page.goto('record/');
  await expect(record.lastTimelineStory).toBeVisible();
  await record.opensResearch();

  const found = await violations(page);
  for (const story of await record.everyTimelineStory()) {
    await record.fullerStoryOf(story).click();
    found.push(...await violations(page, {within: record.timelineScope}));
  }

  expect(found).toEqual([]);
});

test('the price card has no accessibility violations as the price rises, or once it falls', async ({page}) => {
  const charts = chartsPage(page);
  const trades = await charts.scriptedMarket([50000, 50100]);
  await page.goto('demos/charts/the-workspace/');

  await test.step('the price rises', async () => {
    await expect(charts.priceDelta).toHaveText(/^\+/, {timeout: arrivalPatience});

    expect.soft(await violations(page, {within: await charts.priceCardScope()})).toEqual([]);
  });

  await test.step('the price falls', async () => {
    await trades.thenOneAt(49900);
    await expect(charts.priceDelta).toHaveText(/^-/);

    expect.soft(await violations(page, {within: await charts.priceCardScope()})).toEqual([]);
  });
});
