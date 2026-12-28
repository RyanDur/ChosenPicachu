import {BrowserContext, expect, Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {
  chessDashboard, chessGame, openAChessGame, siteFrame, stoppedClock
} from './__test_support';

test('players who go Back from a game find it on the dashboard', {tag: ['@firefox', '@webkit', '@serverRendered']}, async ({page}) => {
  await chessDashboard.opens(page);
  await chessDashboard.startsAGame(page);
  await chessGame.whiteOpens(page);

  await page.goBack();

  await expect(chessDashboard.keptGames(page)).toContainText(['1 move played.']);
  await expect(chessDashboard.keptGames(page)).toContainText(['Black to move']);
});

test('the first move leaves the focus on its square, and a second is played from the keyboard', {tag: '@webkit'}, async ({page}) => {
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
  await chessGame.presses(page, 'd2', 'd4');
  await expect(chessGame.piece(page, 'd4, white pawn')).toBeVisible();

  await page.goBack();
  await page.goBack();
  await expect(chessGame.piece(page, 'e4, white pawn')).toBeVisible();
  await page.goForward();
  await page.goForward();

  await expect(chessGame.piece(page, 'd4, white pawn')).toBeVisible();
});

test('a game open in two tabs follows the moves made in each', async ({page, context}) => {
  await openAChessGame(page);
  await chessGame.whiteOpens(page);
  const otherTab = await context.newPage();
  await otherTab.goto(page.url());
  await siteFrame(otherTab).hydrated();
  await chessGame.piece(page, 'd2, white pawn').focus();

  await chessGame.presses(otherTab, 'e7', 'e5');

  await expect(chessGame.piece(page, 'e5, black pawn')).toBeVisible();
  await expect(chessGame.announced(page)).toHaveText('Black pawn, e7 to e5. White to move');
  await expect(chessGame.piece(page, 'd2, white pawn')).toBeFocused();

  await chessGame.presses(page, 'g1', 'f3');

  await expect(chessGame.piece(otherTab, 'f3, white knight')).toBeVisible();
});

const askedWhatThePawnBecomes = async (page: Page, context: BrowserContext): Promise<Page> => {
  await openAChessGame(page);
  await chessGame.whiteReachesTheLastRow(page);
  await expect(chessGame.promotion(page)).toBeVisible();
  const otherTab = await context.newPage();
  await otherTab.goto(page.url());
  await siteFrame(otherTab).hydrated();
  return otherTab;
};

test('the question of what a pawn becomes closes when another tab plays instead', async ({page, context}) => {
  const otherTab = await askedWhatThePawnBecomes(page, context);

  await chessGame.presses(otherTab, 'd2', 'd4');

  await expect(chessGame.promotion(page)).toBeHidden();
  await expect(chessGame.piece(page, 'd4, white pawn')).toBeVisible();
  await expect(chessGame.square(page, 'b8')).toBeFocused();
});

test('players who go back to the dashboard from the menu land on its Play heading', {tag: ['@firefox', '@webkit', '@serverRendered']}, async ({page}) => {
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
