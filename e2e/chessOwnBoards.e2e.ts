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

test('a player goes on with their game against a person, and gets an answer', {tag: ['@firefox', '@webkit', '@serverRendered']}, async ({page, context}) => {
  const game = await goesOnAgainstAPerson(page, context);
  await game.answersAMoveWith('b8c6');

  await chessGame.square(page, 'g1').click();
  await chessGame.square(page, 'f3').click();

  await expect(chessGame.square(page, 'c6')).toHaveAccessibleName('c6, black knight');
  await expect(chessGame.square(page, 'f3')).toHaveAccessibleName('f3, white knight');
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
