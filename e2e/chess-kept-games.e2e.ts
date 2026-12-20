import {BrowserContext, expect, Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {
  chessDashboard, chessGame, chessMoves, openAChessGame, pressTab, siteFrame, stoppedClock
} from './__test_support';

const kept = (page: Page) => chessDashboard.boards(page, 'Anonymous boards on this browser');

test('players who go Back from a game find it on the dashboard', async ({page}) => {
  await chessDashboard.opens(page);
  await chessDashboard.startsAGame(page);
  await chessGame.whiteOpens(page);

  await page.goBack();

  await expect(kept(page)).toContainText(['1 move played.']);
  await expect(kept(page)).toContainText(['Black to move']);
});

test('players who go Back before a move find no game kept', async ({page}) => {
  await chessDashboard.opens(page);
  await chessDashboard.startsAGame(page);

  await page.goBack();

  await expect(page.getByText('None yet.')).toBeVisible();
});

test('players who reload are in the same game as it stood', async ({page}) => {
  await openAChessGame(page);
  await chessGame.whiteOpens(page);

  await page.reload();

  await expect(chessGame.board(page).getByRole('button', {name: 'e4, white pawn', exact: true})).toBeVisible();
});

test('a player who opens the site again finds the game still listed', async ({page, context}) => {
  await openAChessGame(page);
  await chessGame.whiteOpens(page);
  await page.close();

  const anotherDay = await context.newPage();
  await chessDashboard.opens(anotherDay);

  await expect(kept(anotherDay)).toContainText(['1 move played.']);
});

test('the first move leaves the focus on its square, and a second is played from the keyboard', async ({page}) => {
  await chessDashboard.opens(page);
  await chessDashboard.startsAGame(page);
  await chessGame.whiteOpens(page);
  await expect(chessGame.board(page).getByRole('button', {name: /^e4,/})).toBeFocused();

  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('Enter');

  await expect(chessGame.board(page).getByRole('button', {name: 'e5, black pawn', exact: true})).toBeFocused();
});

test('Back and Forward between two games open each as it stood', async ({page}) => {
  await openAChessGame(page);
  await chessGame.whiteOpens(page);
  await chessDashboard.opens(page);
  await chessDashboard.startsAGame(page);
  await chessMoves.pressed(chessGame.board(page), /^d2,/, /^d4,/);
  await expect(chessGame.board(page).getByRole('button', {name: 'd4, white pawn', exact: true})).toBeVisible();

  await page.goBack();
  await page.goBack();
  await expect(chessGame.board(page).getByRole('button', {name: 'e4, white pawn', exact: true})).toBeVisible();
  await page.goForward();
  await page.goForward();

  await expect(chessGame.board(page).getByRole('button', {name: 'd4, white pawn', exact: true})).toBeVisible();
});

test('a player who continues a game from the keyboard is one Tab from its board', async ({page}) => {
  await openAChessGame(page);
  await chessGame.whiteOpens(page);
  await chessDashboard.opens(page);

  await kept(page).getByRole('link', {name: 'Continue'}).press('Enter');
  await expect(chessGame.region(page)).toBeFocused();
  await pressTab(page);

  await expect(chessGame.board(page).getByRole('button', {name: /^e4,/})).toBeFocused();
});

test('the dashboard lists a game as soon as another tab keeps it', async ({page, context}) => {
  await chessDashboard.opens(page);
  const otherTab = await context.newPage();
  await openAChessGame(otherTab);

  await chessGame.whiteOpens(otherTab);

  await expect(kept(page)).toContainText(['1 move played.']);
});

test('a game open in two tabs follows the moves made in each', async ({page, context}) => {
  await openAChessGame(page);
  await chessGame.whiteOpens(page);
  const otherTab = await context.newPage();
  await otherTab.goto(page.url());
  await siteFrame(otherTab).hydrated();
  await chessGame.board(page).getByRole('button', {name: 'd2, white pawn', exact: true}).focus();

  await chessMoves.pressed(chessGame.board(otherTab), /^e7,/, /^e5,/);

  await expect(chessGame.board(page).getByRole('button', {name: 'e5, black pawn', exact: true})).toBeVisible();
  await expect(page.getByRole('status').filter({hasText: 'Black pawn, e7 to e5. White to move'})).toBeAttached();
  await expect(chessGame.board(page).getByRole('button', {name: 'd2, white pawn', exact: true})).toBeFocused();

  await chessMoves.pressed(chessGame.board(page), /^g1,/, /^f3,/);

  await expect(chessGame.board(otherTab).getByRole('button', {name: 'f3, white knight', exact: true})).toBeVisible();
});

test('a player on a move in the list stays on it when another tab plays', async ({page, context}) => {
  await openAChessGame(page);
  await chessGame.whiteOpens(page);
  await chessMoves.pressed(chessGame.board(page), /^e7,/, /^e5,/);
  const otherTab = await context.newPage();
  await otherTab.goto(page.url());
  await siteFrame(otherTab).hydrated();
  const listed = page.getByRole('region', {name: 'Moves so far'}).getByRole('button');
  await listed.first().focus();

  await chessMoves.pressed(chessGame.board(otherTab), /^g1,/, /^f3,/);

  await expect(listed).toHaveCount(3);
  await expect(listed.first()).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(listed.nth(1)).toBeFocused();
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
  await expect(chessGame.board(page).getByRole('button', {name: 'd4, white pawn', exact: true})).toBeVisible();
  await expect(chessGame.board(page).getByRole('button', {name: /^b8,/})).toBeFocused();
});

test('the question of what a pawn becomes closes when another tab ends the game', async ({page, context}) => {
  const otherTab = await askedWhatThePawnBecomes(page, context);

  await chessGame.opensTheMenu(otherTab);
  await otherTab.getByRole('button', {name: 'White resigns'}).click();

  await expect(chessGame.promotion(page)).toBeHidden();
  await expect(page.getByRole('paragraph').filter({hasText: /^White resigned. Black wins.$/})).toBeVisible();
  await expect(chessGame.board(page).getByRole('button', {name: /^b8,/})).toBeFocused();
});

test('players who go back to the dashboard from the menu land on its Play heading', async ({page}) => {
  await openAChessGame(page);
  await chessGame.whiteOpens(page);

  await chessGame.returnsToTheDashboard(page);

  await expect(page.getByRole('heading', {name: 'Play', exact: true})).toBeFocused();
  await expect(kept(page)).toContainText(['1 move played.']);
});

test('players who go back after the first move of a timed game find that one game', async ({page}) => {
  await page.goto('games/?games-clock=whole&games-time=10');
  await siteFrame(page).hydrated();
  await page.getByRole('link', {name: 'Start a game'}).click();
  await chessGame.whiteOpens(page);

  await page.goBack();

  await expect(kept(page)).toContainText(['10 minutes each']);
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
  await chessGame.opensTheMenu(page);
  await page.getByRole('button', {name: 'Black resigns'}).click();
  await chessGame.opensTheMenu(page);
  await page.getByRole('link', {name: 'Play again'}).click();
  await expect(chessGame.board(page).getByRole('button', {name: 'e2, white pawn', exact: true})).toBeVisible();

  await chessDashboard.opens(page);
  await expect(kept(page)).toContainText(['Black resigned. White wins.']);
  await kept(page).getByRole('link', {name: 'Replay'}).click();

  await expect(chessGame.board(page).getByRole('button', {name: 'e4, white pawn', exact: true})).toBeVisible();
});

const asksToRemoveIt = async (page: Page): Promise<void> =>
  kept(page).getByRole('button', {name: 'Remove'}).press('Enter');

const removesIt = async (page: Page): Promise<void> => {
  await asksToRemoveIt(page);
  await page.getByRole('group', {name: 'Remove this game?'}).getByRole('button', {name: 'Remove'}).press('Enter');
};

test('a player who keeps a game after all is back on the button that asked', async ({page}) => {
  await openAChessGame(page);
  await chessGame.whiteOpens(page);
  await chessDashboard.opens(page);

  await asksToRemoveIt(page);
  await expect(page.getByRole('button', {name: 'Keep it'})).toBeFocused();
  await page.keyboard.press('Enter');

  await expect(kept(page).getByRole('button', {name: 'Remove'})).toBeFocused();
});

test('a player who removes the last game lands on the Boards heading', async ({page}) => {
  await openAChessGame(page);
  await chessGame.whiteOpens(page);
  await chessDashboard.opens(page);

  await removesIt(page);

  await expect(page.getByText('None yet.')).toBeVisible();
  await expect(page.getByRole('heading', {name: 'Boards', exact: true})).toBeFocused();
});

test('a game removed in one tab leaves the other, and does not come back', async ({page, context}) => {
  await openAChessGame(page);
  await chessGame.whiteOpens(page);
  const otherTab = await context.newPage();
  await chessDashboard.opens(otherTab);

  await removesIt(otherTab);

  await expect(page.getByText('That game is not kept in this browser.')).toBeVisible();
  await page.reload();
  await expect(page.getByText('None yet.')).toBeVisible();
});
