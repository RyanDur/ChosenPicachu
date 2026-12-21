import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {chessGame, openAChessGame, pressTab} from './__test_support';

test('a player who hides the details leaves the board by Tab without meeting the Game menu', async ({page}) => {
  await openAChessGame(page);

  await chessGame.hideDetailsButton(page).click();
  await expect(chessGame.movesCard(page)).toBeHidden();
  await chessGame.square(page, 'e2').focus();
  await expect(chessGame.square(page, 'e2')).toBeFocused();
  await pressTab(page);

  await expect(chessGame.hiddenMenuButton(page)).not.toBeFocused();
  await expect(chessGame.hiddenMenuButton(page)).toBeHidden();
});

test('a player who can’t see the board still hears a move while the details are hidden', async ({page}) => {
  await openAChessGame(page);
  await chessGame.hideDetailsButton(page).click();
  await expect(chessGame.movesCard(page)).toBeHidden();

  await chessGame.whiteOpens(page);

  await expect(chessGame.announced(page)).toHaveText('White pawn, e2 to e4. Black to move');
});

test('a player who shows the details again has the Game menu back, one Tab from the board', async ({page}) => {
  await openAChessGame(page);
  await chessGame.hideDetailsButton(page).click();
  await expect(chessGame.movesCard(page)).toBeHidden();

  await chessGame.showDetailsButton(page).click();
  await expect(chessGame.movesCard(page)).toBeVisible();
  await chessGame.square(page, 'e2').focus();
  await pressTab(page);

  await expect(chessGame.menuButton(page)).toBeFocused();
});

test('hiding the details from the keyboard closes an open Game menu', async ({page}) => {
  await openAChessGame(page);
  await chessGame.menuButton(page).press('Enter');
  await expect(chessGame.menuItem(page, 'Agree a draw')).toBeVisible();

  await chessGame.hideDetailsButton(page).press('Enter');
  await expect(chessGame.movesCard(page)).toBeHidden();
  await chessGame.showDetailsButton(page).press('Enter');
  await expect(chessGame.movesCard(page)).toBeVisible();

  await expect(chessGame.menuItem(page, 'Agree a draw')).toBeHidden();
});

test('the button says the details are expanded while they show, and collapsed while they are hidden', async ({page}) => {
  await openAChessGame(page);
  await expect(chessGame.movesCard(page)).toBeVisible();
  await expect(chessGame.hideDetailsButton(page, {expanded: true})).toBeVisible();

  await chessGame.hideDetailsButton(page).click();
  await expect(chessGame.movesCard(page)).toBeHidden();

  await expect(chessGame.showDetailsButton(page, {expanded: false})).toBeVisible();
});
