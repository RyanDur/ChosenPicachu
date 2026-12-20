import {expect, Locator, Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {chessGame, chessMoves, openAChessGame, playerSeat, siteFrame, standInLichess} from './__test_support';

type BoardsListed = 'Your boards' | 'Anonymous boards on this browser';

const boardsIn = (page: Page, listed: BoardsListed): Locator =>
  page.getByRole('list', {name: listed}).getByRole('listitem').filter({has: page.getByRole('heading')});

const goesToTheDashboard = async (page: Page): Promise<void> => {
  await page.getByRole('button', {name: 'Game', exact: true}).click();
  await page.getByRole('link', {name: 'Back to the dashboard'}).click();
};

const whiteOpens = async (page: Page): Promise<void> => {
  await chessMoves.pressed(chessGame.board(page), /^e2,/, /^e4,/);
  await expect(page).not.toHaveURL(/games-board=new/);
};

const playsAGameSignedIn = async (page: Page): Promise<void> => {
  await page.goto('games/');
  await siteFrame(page).hydrated();
  await playerSeat.signsIn(page);
  await page.getByRole('link', {name: 'Start a game'}).click();
  await whiteOpens(page);
};

test.beforeEach(({context}) => standInLichess.answersFor(context, 'Ryan_D'));

test('a signed-in player finds the game they finished under their own boards', async ({page}) => {
  await playsAGameSignedIn(page);
  await page.getByRole('button', {name: 'Game', exact: true}).click();
  await page.getByRole('button', {name: 'Black resigns'}).click();

  await goesToTheDashboard(page);

  await expect(boardsIn(page, 'Your boards')).toContainText(['Black resigned. White wins.']);
});

test('a player copies an anonymous board to their own, and the anonymous one stays', async ({page}) => {
  await openAChessGame(page);
  await whiteOpens(page);
  await goesToTheDashboard(page);
  await playerSeat.signsIn(page);

  await boardsIn(page, 'Anonymous boards on this browser').getByRole('button', {name: 'Copy to my boards'}).press('Enter');

  await expect(boardsIn(page, 'Your boards')).toHaveCount(1);
  await expect(boardsIn(page, 'Anonymous boards on this browser')).toHaveCount(1);
  await expect(page.getByRole('button', {name: 'Copy to my boards'})).toBeFocused();
});

test('the next player at the browser does not see the boards of the one who signed out', async ({page, context}) => {
  await playsAGameSignedIn(page);
  await playerSeat.signsOut(page);
  await expect(playerSeat.opener(page)).toBeFocused();
  await standInLichess.answersFor(context, 'Grace');

  await playerSeat.goesToLichess(page);
  await standInLichess.saysYes(page);

  await expect(page.getByRole('button', {name: 'Account, Grace'})).toBeVisible();
  await expect(page.getByText('None yet. A game you play at this screen while signed in is kept here.')).toBeVisible();
  await expect(page.getByRole('heading', {name: 'White against Black'})).toHaveCount(0);
});

test('a player who signs out of their own game is at the plain dashboard', async ({page}) => {
  await playsAGameSignedIn(page);

  await playerSeat.signsOut(page);

  await expect(page).toHaveURL(/\/games\/?$/);
  await expect(playerSeat.opener(page)).toBeFocused();
});
