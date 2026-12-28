import {BrowserContext, expect, Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {
  chessDashboard, chessGame, gameChat, playerSeat, scrolling, standInGames, standInLichess, wheel
} from './__test_support';

test.beforeEach(({context}) => standInLichess.answersFor(context, 'Ryan_D'));

const goesOnAgainstAPerson = async (page: Page, context: BrowserContext) => {
  const game = await standInGames.opensFor(context, {opponent: 'person'});
  game.plays('e2e4');
  game.plays('e7e5');
  await standInGames.listsOneGoing(context, 'person');
  await chessDashboard.opens(page);
  await playerSeat.signsIn(page);
  await expect(chessDashboard.boards(page, 'Your boards')).toContainText(['You against iris_mori']);
  await chessDashboard.goesOnWithTheirGame(page);
  await expect(chessGame.saysOnTheMovesCard(page, 'Your move. You play white.')).toBeVisible();
  await expect(chessGame.against(page, 'iris_mori')).toBeFocused();
  return game;
};

test('a signed-in player finds the game they finished under their own boards', async ({page}) => {
  await chessDashboard.playsAGameSignedIn(page);
  await chessGame.blackResigns(page);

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

  await chessDashboard.goesOnWithTheirGame(page);

  await expect(chessGame.square(page, 'e4')).toHaveAccessibleName('e4, white pawn');
});

test('a player goes on with their game against a person, and gets an answer', {tag: ['@firefox', '@webkit', '@serverRendered']}, async ({page, context}) => {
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

  await chessGame.offersADraw(page);
  await expect(chessGame.saysOnTheMovesCard(page, 'You offered a draw. Waiting for them.')).toBeVisible();
  game.declinesTheDraw();

  await expect(chessGame.saysOnTheMovesCard(page, 'iris_mori declined the draw. Your move.')).toBeVisible();
  await chessGame.square(page, 'g1').click();
  await expect(chessGame.square(page, 'g1')).toHaveAccessibleName('g1, white knight, picked up');
});

test('a player accepts a draw they are offered, and no piece can be picked up', async ({page, context}) => {
  const game = await goesOnAgainstAPerson(page, context);
  await game.agreesTheDraw();
  game.offersADraw();
  await expect(chessGame.drawOffered(page)).toHaveText('iris_mori offers a draw.');

  await chessGame.acceptsTheDraw(page);

  await expect(chessGame.saysOnTheMovesCard(page, 'Draw agreed.')).toBeVisible();
  await chessGame.square(page, 'g1').press('Enter');
  await expect(chessGame.square(page, 'g1')).toHaveAccessibleName('g1, white knight');
});

const goesOnAtMoveFortyFive = async (page: Page, context: BrowserContext) => {
  const game = await standInGames.opensFor(context, {opponent: 'person'});
  for (let round = 0; round < 11; round++) ['g1f3', 'g8f6', 'f3g1', 'f6g8'].forEach(move => game.plays(move));
  game.plays('g1f3');
  await standInGames.listsOneGoing(context, 'person');
  await chessDashboard.opens(page);
  await playerSeat.signsIn(page);
  await chessDashboard.goesOnWithTheirGame(page);
  await expect(chessGame.movesListed(page)).toHaveCount(45);
  await expect(chessGame.against(page, 'iris_mori')).toBeFocused();
  return game;
};

test('a player who reads the first moves of a game still going and reloads finds the list at the newest', async ({page, context}) => {
  await goesOnAtMoveFortyFive(page, context);
  await chessGame.focusesTheFirstMoveListed(page);
  await expect(chessGame.moveListedAt(page, 45)).not.toBeInViewport();

  await page.reload();

  await expect(gameChat.heading(page)).toBeVisible();
  await expect(chessGame.moveListedAt(page, 45)).toBeInViewport();
});

test('a player reloads on a move near the end of a finished game, and the list still shows it once the chat arrives', async ({page, context}) => {
  const game = await goesOnAtMoveFortyFive(page, context);
  game.theirResignation();
  await expect(chessGame.moveLine(page)).toBeVisible();
  await chessGame.moveListedAt(page, 40).click();
  await expect(page).toHaveURL(/games-move=40/);
  await chessGame.focusesTheFirstMoveListed(page);

  await page.reload();

  await expect(gameChat.heading(page)).toBeVisible();
  await expect(chessGame.moveListedAt(page, 40)).toBeInViewport();
});

test('a player who takes the list elsewhere before Lichess answers for the chat keeps their place in it', async ({page, context}) => {
  const game = await goesOnAtMoveFortyFive(page, context);
  game.theirResignation();
  await expect(chessGame.moveLine(page)).toBeVisible();
  await chessGame.moveListedAt(page, 3).click();
  await expect(page).toHaveURL(/games-move=3(&|#|$)/);
  const letsTheChatIn = await game.holdsTheChat();
  await page.reload();
  await expect(gameChat.heading(page)).toBeVisible();
  await chessGame.focusesTheLastMoveListed(page);
  await expect(chessGame.moveListedAt(page, 3)).not.toBeInViewport();

  letsTheChatIn();

  await expect(gameChat.nothingSaidYet(page, 'iris_mori')).toBeVisible();
  await expect(chessGame.moveListedAt(page, 3)).not.toBeInViewport();
});

test('a player reading the first moves of a long game stays there as their opponent moves, and then resigns', async ({page, context}) => {
  const game = await goesOnAgainstAPerson(page, context);
  for (let round = 0; round < 4; round++) ['g1f3', 'g8f6', 'f3g1', 'f6g8'].forEach(move => game.plays(move));
  game.plays('g1f3');
  await expect(chessGame.movesListed(page)).toHaveCount(19);
  await chessGame.focusesTheFirstMoveListed(page);
  await expect(chessGame.moveListedAt(page, 1)).toBeInViewport();
  await expect(chessGame.moveListedAt(page, 19)).not.toBeInViewport();

  game.plays('g8f6');
  await expect(chessGame.movesListed(page)).toHaveCount(20);
  await expect(chessGame.moveListedAt(page, 1)).toBeInViewport();

  game.theirResignation();
  await expect(chessGame.moveLine(page)).toBeVisible();
  await expect(chessGame.moveListedAt(page, 1)).toBeInViewport();
});

test('a player on a phone declines a draw by keyboard, and is on the game with the page where it was', async ({page, context}) => {
  await page.setViewportSize({width: 390, height: 844});
  const game = await goesOnAgainstAPerson(page, context);
  game.offersADraw();
  await expect(chessGame.offerToDeclineTheDraw(page)).toBeVisible();
  await expect.poll(() => scrolling.documentY(page)).toBeGreaterThan(0);
  await wheel.toTheTop(page);
  await expect.poll(() => scrolling.documentY(page)).toBe(0);

  await chessGame.offerToDeclineTheDraw(page).press('Enter');

  await expect(chessGame.against(page, 'iris_mori')).toBeFocused();
  expect(await scrolling.documentY(page)).toBe(0);
});

test('a player finds how a game they finished in another browser ended', async ({page, context}) => {
  await standInGames.listsOneFinished(context);
  await chessDashboard.opens(page);

  await playerSeat.signsIn(page);

  await expect(chessDashboard.boards(page, 'Your boards')).toContainText(['You resigned. The computer wins.']);
  await expect(chessDashboard.replayOfTheirGame(page)).toBeVisible();
});

test('a player copies an anonymous board to their own, and the anonymous one stays', async ({page}) => {
  await chessDashboard.signsInWithAnAnonymousBoard(page);

  await chessDashboard.copiesToTheirBoards(page);

  await expect(chessDashboard.boards(page, 'Your boards')).toHaveCount(1);
  await expect(chessDashboard.boards(page, 'Anonymous boards on this browser')).toHaveCount(1);
  await expect(chessDashboard.offerToCopyIt(page)).toBeFocused();
});

test('the next player at the browser does not see the boards of the one who signed out', async ({page, context}) => {
  await chessDashboard.playsAGameSignedIn(page);
  await playerSeat.signsOut(page);
  await expect(playerSeat.opener(page)).toBeFocused();
  await standInLichess.answersFor(context, 'Grace');

  await playerSeat.goesToLichess(page);
  await standInLichess.saysYes(page);

  await expect(playerSeat.account(page, 'Grace')).toBeVisible();
  await expect(chessDashboard.noBoardsYet(page)).toBeVisible();
  await expect(chessDashboard.boardNamed(page, 'White against Black')).toHaveCount(0);
});

test('a player who signs out of their own game is at the plain dashboard', async ({page}) => {
  await chessDashboard.playsAGameSignedIn(page);

  await playerSeat.signsOut(page);

  await expect(page).toHaveURL(/\/games\/?$/);
  await expect(playerSeat.opener(page)).toBeFocused();
});
