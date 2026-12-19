import {BrowserContext, expect, Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {chessGame, chessMoves, openAChessGame, pressTab, siteFrame} from './__test_support';

const promotion = (page: Page) => page.getByRole('dialog', {name: 'The pawn becomes a'});

const kept = (page: Page) => page.getByRole('list', {name: 'Boards'}).getByRole('listitem')
  .filter({has: page.getByRole('heading')});

const openTheDashboard = async (page: Page): Promise<void> => {
  await page.goto('games/');
  await siteFrame(page).hydrated();
};

const startAGame = async (page: Page): Promise<void> => {
  await page.getByRole('link', {name: 'Start a game'}).click();
  await expect(chessGame.board(page)).toBeVisible();
};

const whiteOpens = async (page: Page): Promise<void> => {
  await chessMoves.pressed(chessGame.board(page), /^e2,/, /^e4,/);
  await expect(chessGame.board(page).getByRole('button', {name: 'e4, white pawn', exact: true})).toBeVisible();
};

test('players who go Back from a game find it on the dashboard', async ({page}) => {
  await openTheDashboard(page);
  await startAGame(page);
  await whiteOpens(page);

  await page.goBack();

  await expect(kept(page)).toContainText(['1 move played.']);
  await expect(kept(page)).toContainText(['Black to move']);
});

test('players who go Back before a move find no game kept', async ({page}) => {
  await openTheDashboard(page);
  await startAGame(page);

  await page.goBack();

  await expect(page.getByText('No games are kept in this browser yet.')).toBeVisible();
});

test('players who reload are in the same game as it stood', async ({page}) => {
  await openAChessGame(page);
  await whiteOpens(page);

  await page.reload();

  await expect(chessGame.board(page).getByRole('button', {name: 'e4, white pawn', exact: true})).toBeVisible();
});

test('a player who opens the site again finds the game still listed', async ({page, context}) => {
  await openAChessGame(page);
  await whiteOpens(page);
  await page.close();

  const anotherDay = await context.newPage();
  await openTheDashboard(anotherDay);

  await expect(kept(anotherDay)).toContainText(['1 move played.']);
});

test('the first move leaves the focus on its square, and a second is played from the keyboard', async ({page}) => {
  await openTheDashboard(page);
  await startAGame(page);
  await whiteOpens(page);
  await expect(page).not.toHaveURL(/games-board=new/);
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
  await whiteOpens(page);
  await openTheDashboard(page);
  await startAGame(page);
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
  await whiteOpens(page);
  await openTheDashboard(page);

  await kept(page).getByRole('link', {name: 'Continue'}).press('Enter');
  await expect(chessGame.region(page)).toBeFocused();
  await pressTab(page);

  await expect(chessGame.board(page).getByRole('button', {name: /^e4,/})).toBeFocused();
});

test('the dashboard lists a game as soon as another tab keeps it', async ({page, context}) => {
  await openTheDashboard(page);
  const otherTab = await context.newPage();
  await openAChessGame(otherTab);

  await whiteOpens(otherTab);

  await expect(kept(page)).toContainText(['1 move played.']);
});

test('a game open in two tabs follows the moves made in each', async ({page, context}) => {
  await openAChessGame(page);
  await whiteOpens(page);
  await expect(page).not.toHaveURL(/games-board=new/);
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

test('a player with the details hidden hears how to reach the menu when another tab brings a claim', async ({page, context}) => {
  await page.goto('games/?games-board=new&games-details=hidden');
  await siteFrame(page).hydrated();
  await chessMoves.pressed(chessGame.board(page), ...[
    'g1', 'f3', 'g8', 'f6', 'f3', 'g1', 'f6', 'g8', 'g1', 'f3', 'g8', 'f6', 'f3', 'g1'
  ].map(name => new RegExp(`^${name},`)));
  await expect(page).not.toHaveURL(/games-board=new/);
  const otherTab = await context.newPage();
  await otherTab.goto(page.url());
  await siteFrame(otherTab).hydrated();

  await chessMoves.pressed(chessGame.board(otherTab), /^f6,/, /^g8,/);

  await expect(chessGame.region(page).getByRole('status')).toHaveText(
    'Black knight, f6 to g8. White to move. This position has come up three times. ' +
    'Either player can claim a draw from the Game menu. Show the details to reach it.'
  );
});

test('a player on a move in the list stays on it when another tab plays', async ({page, context}) => {
  await openAChessGame(page);
  await whiteOpens(page);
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
  await expect(promotion(page)).toBeVisible();
  const otherTab = await context.newPage();
  await otherTab.goto(page.url());
  await siteFrame(otherTab).hydrated();
  return otherTab;
};

test('the question of what a pawn becomes closes when another tab plays instead', async ({page, context}) => {
  const otherTab = await askedWhatThePawnBecomes(page, context);

  await chessMoves.pressed(chessGame.board(otherTab), /^d2,/, /^d4,/);

  await expect(promotion(page)).toBeHidden();
  await expect(chessGame.board(page).getByRole('button', {name: 'd4, white pawn', exact: true})).toBeVisible();
  await expect(chessGame.board(page).getByRole('button', {name: /^b8,/})).toBeFocused();
});

test('the question of what a pawn becomes closes when another tab ends the game', async ({page, context}) => {
  const otherTab = await askedWhatThePawnBecomes(page, context);

  await otherTab.getByRole('button', {name: 'Game', exact: true}).click();
  await otherTab.getByRole('button', {name: 'White resigns'}).click();

  await expect(promotion(page)).toBeHidden();
  await expect(page.getByRole('paragraph').filter({hasText: /^White resigned. Black wins.$/})).toBeVisible();
  await expect(chessGame.board(page).getByRole('button', {name: /^b8,/})).toBeFocused();
});

test('players who go back to the dashboard from the menu land on its Play heading', async ({page}) => {
  await openAChessGame(page);
  await whiteOpens(page);

  await page.getByRole('button', {name: 'Game', exact: true}).click();
  await page.getByRole('link', {name: 'Back to the dashboard'}).click();

  await expect(page.getByRole('heading', {name: 'Play', exact: true})).toBeFocused();
  await expect(kept(page)).toContainText(['1 move played.']);
});

test('players who play again find the finished game kept, and open it to look at', async ({page}) => {
  await openAChessGame(page);
  await whiteOpens(page);
  await page.getByRole('button', {name: 'Game', exact: true}).click();
  await page.getByRole('button', {name: 'Black resigns'}).click();
  await page.getByRole('button', {name: 'Game', exact: true}).click();
  await page.getByRole('link', {name: 'Play again'}).click();
  await expect(chessGame.board(page).getByRole('button', {name: 'e2, white pawn', exact: true})).toBeVisible();

  await openTheDashboard(page);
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
  await whiteOpens(page);
  await openTheDashboard(page);

  await asksToRemoveIt(page);
  await expect(page.getByRole('button', {name: 'Keep it'})).toBeFocused();
  await page.keyboard.press('Enter');

  await expect(kept(page).getByRole('button', {name: 'Remove'})).toBeFocused();
});

test('a player who removes the last game lands on the Boards heading', async ({page}) => {
  await openAChessGame(page);
  await whiteOpens(page);
  await openTheDashboard(page);

  await removesIt(page);

  await expect(page.getByText('No games are kept in this browser yet.')).toBeVisible();
  await expect(page.getByRole('heading', {name: 'Boards', exact: true})).toBeFocused();
});

test('a game removed in one tab leaves the other, and does not come back', async ({page, context}) => {
  await openAChessGame(page);
  await whiteOpens(page);
  const otherTab = await context.newPage();
  await openTheDashboard(otherTab);

  await removesIt(otherTab);

  await expect(page.getByText('That game is not kept in this browser.')).toBeVisible();
  await page.reload();
  await expect(page.getByText('No games are kept in this browser yet.')).toBeVisible();
});
