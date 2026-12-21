import {BrowserContext, expect, Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {
  chessDashboard, chessGame, chessMoves, openAChessGame, pressTab, siteFrame, stoppedClock
} from './__test_support';

test('players who go Back from a game find it on the dashboard', async ({page}) => {
  await chessDashboard.opens(page);
  await chessDashboard.startsAGame(page);
  await chessGame.whiteOpens(page);

  await page.goBack();

  await expect(chessDashboard.keptGames(page)).toContainText(['1 move played.']);
  await expect(chessDashboard.keptGames(page)).toContainText(['Black to move']);
});

test('players who go Back before a move find no game kept', async ({page}) => {
  await chessDashboard.opens(page);
  await chessDashboard.startsAGame(page);

  await page.goBack();

  await expect(chessDashboard.noGamesKept(page)).toBeVisible();
});

test('players who reload are in the same game as it stood', async ({page}) => {
  await openAChessGame(page);
  await chessGame.whiteOpens(page);

  await page.reload();

  await expect(chessGame.piece(page, 'e4, white pawn')).toBeVisible();
});

test('a player who opens the site again finds the game still listed', async ({page, context}) => {
  await openAChessGame(page);
  await chessGame.whiteOpens(page);
  await page.close();

  const anotherDay = await context.newPage();
  await chessDashboard.opens(anotherDay);

  await expect(chessDashboard.keptGames(anotherDay)).toContainText(['1 move played.']);
});

test('the first move leaves the focus on its square, and a second is played from the keyboard', async ({page}) => {
  await chessDashboard.opens(page);
  await chessDashboard.startsAGame(page);
  await chessGame.whiteOpens(page);
  await expect(chessGame.square(page, 'e4')).toBeFocused();

  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('Enter');

  await expect(chessGame.piece(page, 'e5, black pawn')).toBeFocused();
});

test('Back and Forward between two games open each as it stood', async ({page}) => {
  await openAChessGame(page);
  await chessGame.whiteOpens(page);
  await chessDashboard.opens(page);
  await chessDashboard.startsAGame(page);
  await chessMoves.pressed(chessGame.board(page), /^d2,/, /^d4,/);
  await expect(chessGame.piece(page, 'd4, white pawn')).toBeVisible();

  await page.goBack();
  await page.goBack();
  await expect(chessGame.piece(page, 'e4, white pawn')).toBeVisible();
  await page.goForward();
  await page.goForward();

  await expect(chessGame.piece(page, 'd4, white pawn')).toBeVisible();
});

test('a player who continues a game from the keyboard is one Tab from its board', async ({page}) => {
  await openAChessGame(page);
  await chessGame.whiteOpens(page);
  await chessDashboard.opens(page);

  await chessDashboard.continueLink(page).press('Enter');
  await expect(chessGame.region(page)).toBeFocused();
  await pressTab(page);

  await expect(chessGame.square(page, 'e4')).toBeFocused();
});

test('the dashboard lists a game as soon as another tab keeps it', async ({page, context}) => {
  await chessDashboard.opens(page);
  const otherTab = await context.newPage();
  await openAChessGame(otherTab);

  await chessGame.whiteOpens(otherTab);

  await expect(chessDashboard.keptGames(page)).toContainText(['1 move played.']);
});

test('a game open in two tabs follows the moves made in each', async ({page, context}) => {
  await openAChessGame(page);
  await chessGame.whiteOpens(page);
  const otherTab = await context.newPage();
  await otherTab.goto(page.url());
  await siteFrame(otherTab).hydrated();
  await chessGame.piece(page, 'd2, white pawn').focus();

  await chessMoves.pressed(chessGame.board(otherTab), /^e7,/, /^e5,/);

  await expect(chessGame.piece(page, 'e5, black pawn')).toBeVisible();
  await expect(chessGame.announced(page)).toHaveText('Black pawn, e7 to e5. White to move');
  await expect(chessGame.piece(page, 'd2, white pawn')).toBeFocused();

  await chessMoves.pressed(chessGame.board(page), /^g1,/, /^f3,/);

  await expect(chessGame.piece(otherTab, 'f3, white knight')).toBeVisible();
});

test('a player on a move in the list stays on it when another tab plays', async ({page, context}) => {
  await openAChessGame(page);
  await chessGame.whiteOpens(page);
  await chessMoves.pressed(chessGame.board(page), /^e7,/, /^e5,/);
  const otherTab = await context.newPage();
  await otherTab.goto(page.url());
  await siteFrame(otherTab).hydrated();
  await chessGame.moveListedAt(page, 1).focus();

  await chessMoves.pressed(chessGame.board(otherTab), /^g1,/, /^f3,/);

  await expect(chessGame.movesListed(page)).toHaveCount(3);
  await expect(chessGame.moveListedAt(page, 1)).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(chessGame.moveListedAt(page, 2)).toBeFocused();
});

const askedWhatThePawnBecomes = async (page: Page, context: BrowserContext): Promise<Page> => {
  await openAChessGame(page);
  await chessMoves.whiteReachesTheLastRow(chessGame.board(page));
  await expect(chessGame.promotion(page)).toBeVisible();
  const otherTab = await context.newPage();
  await otherTab.goto(page.url());
  await siteFrame(otherTab).hydrated();
  return otherTab;
};

test('the question of what a pawn becomes closes when another tab plays instead', async ({page, context}) => {
  const otherTab = await askedWhatThePawnBecomes(page, context);

  await chessMoves.pressed(chessGame.board(otherTab), /^d2,/, /^d4,/);

  await expect(chessGame.promotion(page)).toBeHidden();
  await expect(chessGame.piece(page, 'd4, white pawn')).toBeVisible();
  await expect(chessGame.square(page, 'b8')).toBeFocused();
});

test('the question of what a pawn becomes closes when another tab ends the game', async ({page, context}) => {
  const otherTab = await askedWhatThePawnBecomes(page, context);

  await chessGame.whiteResigns(otherTab);

  await expect(chessGame.promotion(page)).toBeHidden();
  await expect(chessGame.saysInTheGame(page, /^White resigned. Black wins.$/)).toBeVisible();
  await expect(chessGame.square(page, 'b8')).toBeFocused();
});

test('players who go back to the dashboard from the menu land on its Play heading', async ({page}) => {
  await openAChessGame(page);
  await chessGame.whiteOpens(page);

  await chessGame.returnsToTheDashboard(page);

  await expect(chessDashboard.playHeading(page)).toBeFocused();
  await expect(chessDashboard.keptGames(page)).toContainText(['1 move played.']);
});

test('players who go back after the first move of a timed game find that one game', async ({page}) => {
  await page.goto('games/?games-clock=whole&games-time=10');
  await siteFrame(page).hydrated();
  await chessDashboard.startsAGame(page);
  await chessGame.whiteOpens(page);

  await page.goBack();

  await expect(chessDashboard.keptGames(page)).toContainText(['10 minutes each']);
  await page.goForward();
  await expect(chessGame.square(page, 'e4')).toHaveAccessibleName('e4, white pawn');
});

test('players who reload a timed game go on with the time they had left', async ({page}) => {
  await stoppedClock(page).showing(new Date('2026-12-20T12:00:00Z'));
  await openAChessGame(page);
  await chessGame.whiteOpens(page);
  await chessGame.blackAnswers(page);
  await page.clock.runFor(4000);
  await expect(chessGame.clock(page, 'White’s clock')).toHaveText('14:56');

  await page.reload();
  await siteFrame(page).hydrated();

  await expect(chessGame.clock(page, 'White’s clock')).toHaveText('14:56');
  await page.clock.runFor(2000);
  await expect(chessGame.clock(page, 'White’s clock')).toHaveText('14:54');
});

test('players who play again find the finished game kept, and open it to look at', async ({page}) => {
  await openAChessGame(page);
  await chessGame.whiteOpens(page);
  await chessGame.blackResigns(page);
  await chessGame.playsAgain(page);
  await expect(chessGame.piece(page, 'e2, white pawn')).toBeVisible();

  await chessDashboard.opens(page);
  await expect(chessDashboard.keptGames(page)).toContainText(['Black resigned. White wins.']);
  await chessDashboard.replaysTheKeptGame(page);

  await expect(chessGame.piece(page, 'e4, white pawn')).toBeVisible();
});

test('a player who keeps a game after all is back on the button that asked', async ({page}) => {
  await openAChessGame(page);
  await chessGame.whiteOpens(page);
  await chessDashboard.opens(page);

  await chessDashboard.asksToRemoveIt(page);
  await expect(chessDashboard.keepItButton(page)).toBeFocused();
  await page.keyboard.press('Enter');

  await expect(chessDashboard.removeButton(page)).toBeFocused();
});

test('a player who removes the last game lands on the Boards heading', async ({page}) => {
  await openAChessGame(page);
  await chessGame.whiteOpens(page);
  await chessDashboard.opens(page);

  await chessDashboard.removesIt(page);

  await expect(chessDashboard.noGamesKept(page)).toBeVisible();
  await expect(chessDashboard.boardsHeading(page)).toBeFocused();
});

test('a game removed in one tab leaves the other, and does not come back', async ({page, context}) => {
  await openAChessGame(page);
  await chessGame.whiteOpens(page);
  const otherTab = await context.newPage();
  await chessDashboard.opens(otherTab);

  await chessDashboard.removesIt(otherTab);

  await expect(chessGame.saysOfAMissingGame(page)).toBeVisible();
  await page.reload();
  await expect(chessDashboard.noGamesKept(page)).toBeVisible();
});
