import {BrowserContext, expect, Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {chessDashboard, chessGame, openAChessGame, playerSeat, standInGames, standInLichess} from './__test_support';

test.beforeEach(({context}) => standInLichess.answersFor(context, 'Ryan_D'));

const goesOnAgainstAPerson = async (page: Page, context: BrowserContext) => {
  const game = await standInGames.opensFor(context, {opponent: 'person'});
  game.plays('e2e4');
  game.plays('e7e5');
  await standInGames.listsOneGoing(context, 'person');
  await chessDashboard.opens(page);
  await playerSeat.signsIn(page);
  await expect(chessDashboard.boards(page, 'Your boards')).toContainText(['You against iris_mori']);
  await chessDashboard.boards(page, 'Your boards').getByRole('link', {name: 'Continue'}).click();
  await expect(chessGame.movesCard(page).getByText('Your move. You play white.')).toBeVisible();
  return game;
};

test('a signed-in player finds the game they finished under their own boards', async ({page}) => {
  await chessDashboard.playsAGameSignedIn(page);
  await chessGame.opensTheMenu(page);
  await page.getByRole('button', {name: 'Black resigns'}).click();

  await chessGame.returnsToTheDashboard(page);

  await expect(chessDashboard.boards(page, 'Your boards')).toContainText(['Black resigned. White wins.']);
});

test('a player finds a game they started in another browser, and goes on with it', async ({page, context}) => {
  const game = await standInGames.opensFor(context);
  game.plays('e2e4');
  await standInGames.listsOneGoing(context);
  await chessDashboard.opens(page);
  await playerSeat.signsIn(page);
  await expect(chessDashboard.boards(page, 'Your boards')).toContainText(['computer, level 3']);

  await chessDashboard.boards(page, 'Your boards').getByRole('link', {name: 'Continue'}).click();

  await expect(chessGame.square(page, 'e4')).toHaveAccessibleName('e4, white pawn');
});

test('a player goes on with their game against a person, and gets an answer', async ({page, context}) => {
  const game = await goesOnAgainstAPerson(page, context);
  await game.answersAMoveWith('b8c6');

  await chessGame.square(page, 'g1').click();
  await chessGame.square(page, 'f3').click();

  await expect(chessGame.square(page, 'c6')).toHaveAccessibleName('c6, black knight');
  await expect(chessGame.square(page, 'f3')).toHaveAccessibleName('f3, white knight');
});

test('a player offers a draw, hears it was declined, and the game goes on', async ({page, context}) => {
  const game = await goesOnAgainstAPerson(page, context);
  await game.takesADrawOffer();

  await chessGame.opensTheMenu(page);
  await page.getByRole('button', {name: 'Offer a draw'}).click();
  await expect(chessGame.movesCard(page).getByText('You offered a draw. Waiting for them.')).toBeVisible();
  game.declinesTheDraw();

  await expect(chessGame.movesCard(page).getByText('iris_mori declined the draw. Your move.')).toBeVisible();
  await chessGame.square(page, 'g1').click();
  await expect(chessGame.square(page, 'g1')).toHaveAccessibleName('g1, white knight, picked up');
});

test('a player accepts a draw they are offered, and no piece can be picked up', async ({page, context}) => {
  const game = await goesOnAgainstAPerson(page, context);
  await game.agreesTheDraw();
  game.offersADraw();
  await expect(chessGame.movesCard(page).getByRole('alert')).toHaveText('iris_mori offers a draw.');

  await chessGame.movesCard(page).getByRole('button', {name: 'Accept'}).click();

  await expect(chessGame.movesCard(page).getByText('Draw agreed.')).toBeVisible();
  await chessGame.square(page, 'g1').press('Enter');
  await expect(chessGame.square(page, 'g1')).toHaveAccessibleName('g1, white knight');
});

test('a player finds how a game they finished in another browser ended', async ({page, context}) => {
  await standInGames.listsOneFinished(context);
  await chessDashboard.opens(page);

  await playerSeat.signsIn(page);

  await expect(chessDashboard.boards(page, 'Your boards')).toContainText(['You resigned. The computer wins.']);
  await expect(chessDashboard.boards(page, 'Your boards').getByRole('link', {name: 'Replay'})).toBeVisible();
});

test('a player copies an anonymous board to their own, and the anonymous one stays', async ({page}) => {
  await openAChessGame(page);
  await chessGame.whiteOpens(page);
  await chessGame.returnsToTheDashboard(page);
  await playerSeat.signsIn(page);

  await chessDashboard.boards(page, 'Anonymous boards on this browser')
    .getByRole('button', {name: 'Copy to my boards'}).press('Enter');

  await expect(chessDashboard.boards(page, 'Your boards')).toHaveCount(1);
  await expect(chessDashboard.boards(page, 'Anonymous boards on this browser')).toHaveCount(1);
  await expect(page.getByRole('button', {name: 'Copy to my boards'})).toBeFocused();
});

test('the next player at the browser does not see the boards of the one who signed out', async ({page, context}) => {
  await chessDashboard.playsAGameSignedIn(page);
  await playerSeat.signsOut(page);
  await expect(playerSeat.opener(page)).toBeFocused();
  await standInLichess.answersFor(context, 'Grace');

  await playerSeat.goesToLichess(page);
  await standInLichess.saysYes(page);

  await expect(page.getByRole('button', {name: 'Account, Grace'})).toBeVisible();
  await expect(page.getByText('None yet. Start a game while you are signed in, and it is listed here.')).toBeVisible();
  await expect(page.getByRole('heading', {name: 'White against Black'})).toHaveCount(0);
});

test('a player who signs out of their own game is at the plain dashboard', async ({page}) => {
  await chessDashboard.playsAGameSignedIn(page);

  await playerSeat.signsOut(page);

  await expect(page).toHaveURL(/\/games\/?$/);
  await expect(playerSeat.opener(page)).toBeFocused();
});
