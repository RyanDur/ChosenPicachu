import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {chessGame, chessMoves, openAChessGame, pressTab} from './__test_support';

test('a player who hides the details leaves the board by Tab without meeting the Game menu', async ({page}) => {
  await openAChessGame(page);

  await page.getByRole('button', {name: 'Hide details'}).click();
  await expect(chessGame.movesCard(page)).toBeHidden();
  await chessGame.square(page, 'e2').focus();
  await expect(chessGame.square(page, 'e2')).toBeFocused();
  await pressTab(page);

  const hiddenGameMenu = page.getByRole('button', {includeHidden: true}).filter({hasText: /^Game/});
  await expect(hiddenGameMenu).not.toBeFocused();
  await expect(hiddenGameMenu).toBeHidden();
});

test('a player who can’t see the board still hears a move while the details are hidden', async ({page}) => {
  await openAChessGame(page);
  await page.getByRole('button', {name: 'Hide details'}).click();
  await expect(chessGame.movesCard(page)).toBeHidden();

  await chessMoves.pressed(chessGame.board(page), /^e2,/, /^e4,/);

  await expect(chessGame.region(page).getByRole('status'))
    .toHaveText('White pawn, e2 to e4. Black to move');
});

test('a player who shows the details again has the Game menu back, one Tab from the board', async ({page}) => {
  await openAChessGame(page);
  await page.getByRole('button', {name: 'Hide details'}).click();
  await expect(chessGame.movesCard(page)).toBeHidden();

  await page.getByRole('button', {name: 'Show details'}).click();
  await expect(chessGame.movesCard(page)).toBeVisible();
  await chessGame.square(page, 'e2').focus();
  await pressTab(page);

  await expect(page.getByRole('button', {name: 'Game', exact: true})).toBeFocused();
});

test('hiding the details from the keyboard closes an open Game menu', async ({page}) => {
  await openAChessGame(page);
  await page.getByRole('button', {name: 'Game', exact: true}).press('Enter');
  await expect(page.getByRole('button', {name: 'Agree a draw'})).toBeVisible();

  await page.getByRole('button', {name: 'Hide details'}).press('Enter');
  await expect(chessGame.movesCard(page)).toBeHidden();
  await page.getByRole('button', {name: 'Show details'}).press('Enter');
  await expect(chessGame.movesCard(page)).toBeVisible();

  await expect(page.getByRole('button', {name: 'Agree a draw'})).toBeHidden();
});

test('the button says the details are expanded while they show, and collapsed while they are hidden', async ({page}) => {
  await openAChessGame(page);
  await expect(chessGame.movesCard(page)).toBeVisible();
  await expect(page.getByRole('button', {name: 'Hide details', expanded: true})).toBeVisible();

  await page.getByRole('button', {name: 'Hide details'}).click();
  await expect(chessGame.movesCard(page)).toBeHidden();

  await expect(page.getByRole('button', {name: 'Show details', expanded: false})).toBeVisible();
});
