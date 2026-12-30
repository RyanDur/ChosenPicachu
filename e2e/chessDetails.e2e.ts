import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {chessGame, openChessGame, tabKey} from './__test_support';

test('a player who hides the details leaves the board by Tab without meeting the Game menu', async ({page}) => {
  await openChessGame(page);

  await chessGame.hidesDetails(page);
  await expect(chessGame.movesCard(page)).toBeHidden();
  await chessGame.square(page, 'e2').focus();
  await expect(chessGame.square(page, 'e2')).toBeFocused();
  await tabKey.press(page);

  await expect(chessGame.menuPutAway(page)).not.toBeFocused();
  await expect(chessGame.menuPutAway(page)).toBeHidden();
});

test('a player who shows the details again has the Game menu back, one Tab from the board', async ({page}) => {
  await openChessGame(page);
  await chessGame.hidesDetails(page);
  await expect(chessGame.movesCard(page)).toBeHidden();

  await chessGame.showsDetails(page);
  await expect(chessGame.movesCard(page)).toBeVisible();
  await chessGame.square(page, 'e2').focus();
  await tabKey.press(page);

  await expect(chessGame.offerOfMenu(page)).toBeFocused();
});

test('two players who hide the details on a small phone held sideways read both sides’ names whole', async ({page}) => {
  await page.setViewportSize({width: 640, height: 320});
  await openChessGame(page);

  await chessGame.hidesDetails(page);

  await expect(chessGame.sideName(page, 'White')).toBeInViewport({ratio: 1});
  await expect(chessGame.sideName(page, 'Black')).toBeInViewport({ratio: 1});
});
