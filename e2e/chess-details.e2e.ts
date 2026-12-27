import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {chessGame, openAChessGame, pressTab} from './__test_support';

test('a player who hides the details leaves the board by Tab without meeting the Game menu', async ({page}) => {
  await openAChessGame(page);

  await chessGame.hidesTheDetails(page);
  await expect(chessGame.movesCard(page)).toBeHidden();
  await chessGame.square(page, 'e2').focus();
  await expect(chessGame.square(page, 'e2')).toBeFocused();
  await pressTab(page);

  await expect(chessGame.menuPutAway(page)).not.toBeFocused();
  await expect(chessGame.menuPutAway(page)).toBeHidden();
});

test('a player who can’t see the board still hears a move while the details are hidden', async ({page}) => {
  await openAChessGame(page);
  await chessGame.hidesTheDetails(page);
  await expect(chessGame.movesCard(page)).toBeHidden();

  await chessGame.whiteOpens(page);

  await expect(chessGame.announced(page)).toHaveText('White pawn, e2 to e4. Black to move');
});

test('a player who shows the details again has the Game menu back, one Tab from the board', async ({page}) => {
  await openAChessGame(page);
  await chessGame.hidesTheDetails(page);
  await expect(chessGame.movesCard(page)).toBeHidden();

  await chessGame.showsTheDetails(page);
  await expect(chessGame.movesCard(page)).toBeVisible();
  await chessGame.square(page, 'e2').focus();
  await pressTab(page);

  await expect(chessGame.offerOfTheMenu(page)).toBeFocused();
});

test('hiding the details from the keyboard closes an open Game menu', async ({page}) => {
  await openAChessGame(page);
  await chessGame.offerOfTheMenu(page).press('Enter');
  await expect(chessGame.menuItem(page, 'Agree a draw')).toBeVisible();

  await chessGame.offerToHideDetails(page).press('Enter');
  await expect(chessGame.movesCard(page)).toBeHidden();
  await chessGame.offerToShowDetails(page).press('Enter');
  await expect(chessGame.movesCard(page)).toBeVisible();

  await expect(chessGame.menuItem(page, 'Agree a draw')).toBeHidden();
});

test('the button says the details are expanded while they show, and collapsed while they are hidden', async ({page}) => {
  await openAChessGame(page);
  await expect(chessGame.movesCard(page)).toBeVisible();
  await expect(chessGame.offerToHideDetails(page, {expanded: true})).toBeVisible();

  await chessGame.hidesTheDetails(page);
  await expect(chessGame.movesCard(page)).toBeHidden();

  await expect(chessGame.offerToShowDetails(page, {expanded: false})).toBeVisible();
});

test('two players who hide the details on a small phone held sideways read both sides’ names whole', async ({page}) => {
  await page.setViewportSize({width: 640, height: 320});
  await openAChessGame(page);

  await chessGame.hidesTheDetails(page);

  await expect(chessGame.nameOfASide(page, 'White')).toBeInViewport({ratio: 1});
  await expect(chessGame.nameOfASide(page, 'Black')).toBeInViewport({ratio: 1});
});
