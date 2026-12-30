import {expect, Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {chessGame, boxOf, openChessGame, tabKey, insecureOrigin} from './__test_support';

test('two players open a game on a page without https', async ({page, baseURL}) => {
  await page.goto(await insecureOrigin.addressOf(page, new URL('games/?games-board=new', baseURL)));

  await expect(chessGame.squareSaying(page, 'e2, white pawn')).toBeVisible();
});

test('a player at the keyboard is back on the Game button after agreeing a draw', async ({page}) => {
  await openChessGame(page);
  const opener = chessGame.offerOfTheMenu(page);
  await opener.press('Enter');

  await chessGame.menuItem(page, 'Agree a draw').press('Enter');

  await expect(chessGame.saysInTheGame(page, /^The players agreed a draw.$/)).toBeVisible();
  await expect(opener).toBeFocused();
});

test('a player whose pawn reaches the last row chooses what it becomes', async ({page}) => {
  await openChessGame(page);
  await chessGame.whiteReachesTheLastRow(page);

  await chessGame.becomes(page, 'Queen');

  await expect(chessGame.piece(page, 'b8, white queen')).toBeFocused();
  await expect(chessGame.announced(page)).toHaveText('White pawn, b7 to b8, becoming a queen. Black to move');
});

test('a player takes back a pawn’s move to the last row, and is back on the pawn each way', async ({page}) => {
  await openChessGame(page);
  const pawn = chessGame.piece(page, 'b7, white pawn');
  await chessGame.whiteReachesTheLastRow(page);

  await chessGame.promotionChoice(page, 'Take the move back').click();
  await expect(pawn).toBeFocused();

  await page.keyboard.press('Enter');
  await chessGame.squareSaying(page, /^b8, empty/).press('Enter');
  await expect(chessGame.promotionChoice(page, 'Queen')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(pawn).toBeFocused();
  await expect(chessGame.saysInTheGame(page, /^White to move$/)).toBeVisible();
});

test.describe('a move in words', () => {
  const inWords = 'Knight to King’s Bishop three';

  const afterAKnightMove = async (page: Page): Promise<void> => {
    await openChessGame(page);
    await chessGame.presses(page, 'g1', 'f3');
  };

  test('a player who presses a move they are already reading in words goes on reading it', async ({page}) => {
    await afterAKnightMove(page);
    await chessGame.moveScored(page, 'knight to f3').hover();
    await expect(chessGame.readsInTheGame(page, inWords)).toBeVisible();

    await chessGame.moveScored(page, 'knight to f3').click();

    await expect(chessGame.readsInTheGame(page, inWords)).toBeVisible();
  });

  test('a player who reaches a move with the keyboard reads it in words, and Escape puts them away', async ({page}) => {
    await afterAKnightMove(page);
    await chessGame.offerOfTheMenu(page).focus();
    await tabKey.press(page);
    await expect(chessGame.readsInTheGame(page, inWords)).toBeVisible();

    await page.keyboard.press('Escape');

    await expect(chessGame.readsInTheGame(page, inWords)).toBeHidden();
    await expect(chessGame.moveScored(page, 'knight to f3')).toBeFocused();
  });

  test('a player who taps a move on a phone reads it in words until they tap elsewhere', {tag: ['@iPhone', '@webkit']}, async ({page}) => {
    await afterAKnightMove(page);
    await chessGame.moveScored(page, 'knight to f3').tap();
    await expect(chessGame.readsInTheGame(page, inWords)).toBeVisible();

    await chessGame.movesHeading(page).tap();

    await expect(chessGame.readsInTheGame(page, inWords)).toBeHidden();
  });

  test('the Game menu stays open while the mouse crosses a move', async ({page}) => {
    await page.clock.install();
    await afterAKnightMove(page);
    await chessGame.opensTheMenu(page);
    const {x, y, width, height} = await boxOf(chessGame.moveScored(page, 'knight to f3'));

    await page.mouse.move(x + width / 2, y + height / 2);
    await page.clock.runFor(1000);

    await expect(chessGame.readsInTheGame(page, inWords)).toBeHidden();
    await expect(chessGame.menu(page)).toBeVisible();
  });
});
