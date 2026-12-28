import {expect, Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {chessGame, boxOf, openAChessGame, pressTab, withoutHttps} from './__test_support';

const whiteMovesAPawn = async (page: Page): Promise<void> => {
  await chessGame.squareSaying(page, 'e2, white pawn').click();
  await chessGame.squareSaying(page, 'e4, empty').click();
};

test('two players on the Games page see a board of sixty-four squares between them', async ({page}) => {
  await openAChessGame(page);

  await expect(chessGame.everySquare(page)).toHaveCount(64);
  await expect(chessGame.squareSaying(page, 'e4, empty')).toBeVisible();
});

test('two players open a game on a page without https', async ({page, baseURL}) => {
  await page.goto(await withoutHttps.addressOf(page, new URL('games/?games-board=new', baseURL)));

  await expect(chessGame.squareSaying(page, 'e2, white pawn')).toBeVisible();
});

test('two players on the Games page find the pieces set up for a game, each named with its square', async ({page}) => {
  await openAChessGame(page);

  await expect(chessGame.squareSaying(page, 'g1, white knight')).toBeVisible();
  await expect(chessGame.squareSaying(page, 'd8, black queen')).toBeVisible();
});

test('a player who presses a square steps from it with an arrow key', async ({page}) => {
  await openAChessGame(page);

  await chessGame.square(page, 'c7').click();
  await page.keyboard.press('ArrowRight');

  await expect(chessGame.square(page, 'c8')).toBeFocused();
});

test('a player moves a pawn by pressing it and then an empty square', async ({page}) => {
  await openAChessGame(page);

  await chessGame.squareSaying(page, 'e2, white pawn').click();
  await chessGame.squareSaying(page, 'e4, empty').click();

  await expect(chessGame.piece(page, 'e4, white pawn')).toBeVisible();
  await expect(chessGame.squareSaying(page, 'e2, empty')).toBeVisible();
});

test('a player who picked a pawn up lets go of it with Escape', async ({page}) => {
  await openAChessGame(page);
  await chessGame.squareSaying(page, 'e2, white pawn').click();
  await expect(chessGame.squareSaying(page, 'e2, white pawn, picked up')).toBeVisible();

  await page.keyboard.press('Escape');

  await expect(chessGame.piece(page, 'e2, white pawn')).toBeVisible();
});

test('a player moves a pawn with the keyboard alone', async ({page}) => {
  await openAChessGame(page);
  await chessGame.offerToHideDetails(page).focus();
  await page.keyboard.press('Tab');
  await expect(chessGame.squareSaying(page, 'e2, white pawn')).toBeFocused();

  await page.keyboard.press('Enter');
  await expect(chessGame.squareSaying(page, 'e2, white pawn, picked up')).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');

  await expect(chessGame.piece(page, 'e4, white pawn')).toBeFocused();
  await expect(chessGame.squareSaying(page, 'e2, empty')).toBeVisible();
});

test('two players who start a game read that White is to move', async ({page}) => {
  await openAChessGame(page);

  await expect(chessGame.saysInTheGame(page, /^White to move$/)).toBeVisible();
});

test('two players read that the turn passes to Black once White moves', {tag: ['@chromium', '@firefox', '@webkit', '@serverRendered']}, async ({page}) => {
  await openAChessGame(page);

  await whiteMovesAPawn(page);

  await expect(chessGame.saysInTheGame(page, /^Black to move$/)).toBeVisible();
});

test('a player who can’t see the board hears the move and then whose turn it is', async ({page}) => {
  await openAChessGame(page);

  await whiteMovesAPawn(page);

  await expect(chessGame.announced(page)).toHaveText('White pawn, e2 to e4. Black to move');
});

test('a player who presses a black piece on White’s move picks nothing up', async ({page}) => {
  await openAChessGame(page);

  await chessGame.squareSaying(page, 'e7, black pawn').click();

  await expect(chessGame.piece(page, 'e7, black pawn')).toBeFocused();
  await expect(chessGame.squareSaying(page, /picked up/)).toHaveCount(0);
});

test('a player takes a black pawn by putting a white one on its square', async ({page}) => {
  await openAChessGame(page);
  await whiteMovesAPawn(page);
  await chessGame.squareSaying(page, 'd7, black pawn').click();
  await chessGame.squareSaying(page, 'd5, empty').click();
  await chessGame.squareSaying(page, 'e4, white pawn').click();

  await chessGame.squareSaying(page, 'd5, black pawn').click();

  await expect(chessGame.piece(page, 'd5, white pawn')).toBeVisible();
  await expect(chessGame.squareSaying(page, /, black /)).toHaveCount(15);
});

test('a player who picked one pawn up changes their mind and picks another', async ({page}) => {
  await openAChessGame(page);
  await chessGame.squareSaying(page, 'e2, white pawn').click();

  await chessGame.squareSaying(page, 'd2, white pawn').click();

  await expect(chessGame.squareSaying(page, 'd2, white pawn, picked up')).toBeVisible();
  await expect(chessGame.piece(page, 'e2, white pawn')).toBeVisible();
  await expect(chessGame.squareSaying(page, /, (white|black) /)).toHaveCount(32);
});

test('a player resigns on their move, and the page says who won and takes no more moves', async ({page}) => {
  await openAChessGame(page);
  await whiteMovesAPawn(page);

  await chessGame.opensTheMenu(page);
  await chessGame.menuItem(page, 'Black resigns').click();

  await expect(chessGame.saysInTheGame(page, /^Black resigned. White wins.$/)).toBeVisible();
  await chessGame.squareSaying(page, 'd7, black pawn').press('Enter');
  await expect(chessGame.piece(page, 'd7, black pawn')).toBeFocused();
  await expect(chessGame.squareSaying(page, /picked up/)).toHaveCount(0);
});

test('two players agree a draw, and the page says so and takes no more moves', async ({page}) => {
  await openAChessGame(page);
  await whiteMovesAPawn(page);

  await chessGame.opensTheMenu(page);
  await chessGame.menuItem(page, 'Agree a draw').click();

  await expect(chessGame.saysInTheGame(page, /^The players agreed a draw.$/)).toBeVisible();
  await chessGame.squareSaying(page, 'd7, black pawn').press('Enter');
  await expect(chessGame.piece(page, 'd7, black pawn')).toBeFocused();
  await expect(chessGame.squareSaying(page, /picked up/)).toHaveCount(0);
});

test('the Game menu closes once a player resigns from it', async ({page}) => {
  await openAChessGame(page);
  const menu = chessGame.menu(page);
  await chessGame.opensTheMenu(page);
  await expect(menu).toBeVisible();

  await chessGame.menuItem(page, 'White resigns').click();

  await expect(chessGame.saysInTheGame(page, /^White resigned. Black wins.$/)).toBeVisible();
  await expect(menu).toBeHidden();
});

test('a player at the keyboard is back on the Game button after agreeing a draw', async ({page}) => {
  await openAChessGame(page);
  const opener = chessGame.offerOfTheMenu(page);
  await opener.press('Enter');

  await chessGame.menuItem(page, 'Agree a draw').press('Enter');

  await expect(chessGame.saysInTheGame(page, /^The players agreed a draw.$/)).toBeVisible();
  await expect(opener).toBeFocused();
});

test('a player who presses the other side’s piece reads why it was turned away, until they pick up their own', async ({page}) => {
  await openAChessGame(page);
  const reason = 'That piece is Black’s, and it is White’s move.';

  await chessGame.squareSaying(page, 'e7, black pawn').click();

  await expect(chessGame.saysInTheGame(page, reason)).toBeVisible();
  await expect(chessGame.announced(page)).toHaveText(`Black pawn, e7. ${reason}`);
  await chessGame.squareSaying(page, 'e2, white pawn').click();
  await expect(chessGame.squareSaying(page, 'e2, white pawn, picked up')).toBeVisible();
  await expect(chessGame.readsInTheGame(page, reason)).toHaveCount(0);
});

test('a player who presses a piece after the game has ended reads that no piece can move', async ({page}) => {
  await openAChessGame(page);
  await chessGame.opensTheMenu(page);
  await chessGame.menuItem(page, 'Agree a draw').click();
  await expect(chessGame.saysInTheGame(page, 'The players agreed a draw.')).toBeVisible();

  await chessGame.squareSaying(page, 'e2, white pawn').press('Enter');

  await expect(chessGame.saysInTheGame(page, 'The game is over, so no piece can move.')).toBeVisible();
});

test('a player whose rook is blocked reads how a rook moves, and still holds it', async ({page}) => {
  await openAChessGame(page);
  const reason = 'That move was turned away. A rook moves along its row or its column, '
    + 'and stops at the first piece in its way.';
  await chessGame.squareSaying(page, 'a1, white rook').click();

  await chessGame.squareSaying(page, 'a3, empty').click();

  await expect(chessGame.saysInTheGame(page, reason)).toBeVisible();
  await expect(chessGame.announced(page)).toHaveText(`a3. ${reason}`);
  await expect(chessGame.squareSaying(page, 'a1, white rook, picked up')).toBeVisible();
  await expect(chessGame.squareSaying(page, 'a3, empty')).toBeVisible();
});

test('a player who picks up a rook sees where it can go, and takes a piece it can reach', async ({page}) => {
  await openAChessGame(page);
  await chessGame.squareSaying(page, 'a2, white pawn').click();
  await chessGame.squareSaying(page, 'a4, empty').click();
  await chessGame.squareSaying(page, 'b7, black pawn').click();
  await chessGame.squareSaying(page, 'b5, empty').click();
  await chessGame.squareSaying(page, 'a4, white pawn').click();
  await chessGame.squareSaying(page, 'b5, black pawn').click();
  await chessGame.squareSaying(page, 'e7, black pawn').click();
  await chessGame.squareSaying(page, 'e5, empty').click();

  await chessGame.squareSaying(page, 'a1, white rook').click();

  await expect(chessGame.squareSaying(page, /your piece can move here$/)).toHaveCount(5);
  await chessGame.squareSaying(page, 'a7, black pawn, your piece can take here').click();
  await expect(chessGame.squareSaying(page, 'a7, white rook')).toBeVisible();
  await expect(chessGame.squareSaying(page, /your piece can/)).toHaveCount(0);
});

test('two players read their first two moves as one row of the score sheet', async ({page}) => {
  await openAChessGame(page);

  await chessGame.presses(page, 'g1', 'f3', 'e7', 'e5');

  await expect(chessGame.scored(page, 1, 'Nf3')).toBeVisible();
  await expect(chessGame.scored(page, 1, 'e5')).toBeVisible();
});

test('a player who takes a pawn reads the capture on the score sheet', async ({page}) => {
  await openAChessGame(page);
  await chessGame.presses(page, 'g1', 'f3', 'e7', 'e5');

  await chessGame.presses(page, 'f3', 'e5');

  await expect(chessGame.scored(page, 2, 'Nxe5')).toBeVisible();
});

test('a player whose pawn reaches the last row chooses what it becomes', async ({page}) => {
  await openAChessGame(page);
  await chessGame.whiteReachesTheLastRow(page);

  await chessGame.becomes(page, 'Queen');

  await expect(chessGame.piece(page, 'b8, white queen')).toBeFocused();
  await expect(chessGame.announced(page)).toHaveText('White pawn, b7 to b8, becoming a queen. Black to move');
});

test('a player takes back a pawn’s move to the last row, and is back on the pawn each way', async ({page}) => {
  await openAChessGame(page);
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
    await openAChessGame(page);
    await chessGame.presses(page, 'g1', 'f3');
  };

  test('a player who points at a move reads it in words', async ({page}) => {
    await afterAKnightMove(page);

    await chessGame.moveScored(page, 'knight to f3').hover();

    await expect(chessGame.readsInTheGame(page, inWords)).toBeVisible();
  });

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
    await pressTab(page);
    await expect(chessGame.readsInTheGame(page, inWords)).toBeVisible();

    await page.keyboard.press('Escape');

    await expect(chessGame.readsInTheGame(page, inWords)).toBeHidden();
    await expect(chessGame.moveScored(page, 'knight to f3')).toBeFocused();
  });

  test('a player who goes from move to move with the arrow keys reads each one in words', async ({page}) => {
    await openAChessGame(page);
    await chessGame.presses(page, 'e2', 'e4', 'c7', 'c5', 'g1', 'f3');
    await chessGame.moveScored(page, 'pawn to e4').focus();

    await page.keyboard.press('ArrowRight');
    await expect(chessGame.readsInTheGame(page, 'Pawn to Queen’s Bishop four')).toBeVisible();

    await page.keyboard.press('ArrowRight');
    await expect(chessGame.readsInTheGame(page, inWords)).toBeVisible();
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
