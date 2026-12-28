import {expect, Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {chessDashboard, chessGame, pillSwitch, playerSeat, siteFrame, standInGames, standInLichess} from './__test_support';

const opens = async (page: Page, address: string): Promise<void> => {
  await page.goto(address);
  await siteFrame(page).hydrated();
};

const startsAGame = async (page: Page): Promise<void> => {
  await pillSwitch(page, 'Players').choose('1');
  await pillSwitch(page, 'Computer level').choose('3');
  await pillSwitch(page, 'You play').choose('white');
  await chessDashboard.startsAgainstTheComputer(page);
};

test.beforeEach(({context}) => standInLichess.answersFor(context, 'Ryan_D'));

test('a signed-in player starts a game against the computer, and it is their move', {tag: ['@firefox', '@webkit', '@serverRendered']}, async ({page, context}) => {
  await standInGames.opensFor(context);
  await opens(page, 'games/');
  await playerSeat.signsIn(page);

  await startsAGame(page);

  await expect(chessGame.saysOnTheMovesCard(page, 'Your move. You play white.')).toBeVisible();
});

test('a game goes on in a second tab when the first one closes', async ({page, context}) => {
  const game = await standInGames.opensFor(context);
  await game.answersAMoveWith('g8f6');
  await opens(page, 'games/');
  await playerSeat.signsIn(page, {keep: true});
  await startsAGame(page);
  const other = await context.newPage();
  await opens(other, standInGames.address);
  await chessGame.square(other, 'e2').click();
  await chessGame.square(other, 'e4').click();
  await expect(chessGame.squareSaying(page, 'e4, white pawn')).toBeVisible();
  await expect(chessGame.square(other, 'f6')).toHaveAccessibleName('f6, black knight');

  await page.close();
  game.plays('d2d4');
  game.plays('e7e5');

  await expect(chessGame.square(other, 'e5')).toHaveAccessibleName('e5, black pawn');
  await expect(chessGame.saysOnTheMovesCard(other, 'Your move. You play white.')).toBeVisible();
});

test('a player makes a move, and the computer answers it', {tag: ['@firefox', '@webkit', '@serverRendered']}, async ({page, context}) => {
  const game = await standInGames.opensFor(context);
  await game.answersAMoveWith('g8f6');
  await opens(page, 'games/');
  await playerSeat.signsIn(page);
  await startsAGame(page);

  await chessGame.square(page, 'e2').click();
  await chessGame.square(page, 'e4').click();

  await expect(chessGame.square(page, 'f6')).toHaveAccessibleName('f6, black knight');
  await expect(chessGame.squareSaying(page, 'e4, white pawn')).toBeVisible();
  await expect(chessGame.saysOnTheMovesCard(page, 'Your move. You play white.')).toBeVisible();
});

test('a player resigns, and still finds how the game ended among their boards', {tag: ['@firefox', '@webkit', '@serverRendered']}, async ({page, context}) => {
  const game = await standInGames.opensFor(context);
  await game.takesAResignation();
  ['e2e4', 'e7e5'].forEach(game.plays);
  await opens(page, 'games/');
  await playerSeat.signsIn(page);
  await startsAGame(page);
  await expect(chessGame.square(page, 'e5')).toHaveAccessibleName('e5, black pawn');

  await chessGame.resigns(page);
  await expect(chessGame.saysOnTheMovesCard(page, 'You resigned. The computer wins.')).toBeVisible();
  await page.goBack();

  await expect(chessDashboard.theirBoards(page)).toContainText('You resigned. The computer wins.');
});
