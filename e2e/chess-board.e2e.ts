import {expect, Locator} from '@playwright/test';
import {test} from './__test_support/journey';
import {siteFrame} from './__test_support';

const startAgainChosen = async (game: Locator): Promise<void> => {
  await game.getByRole('button', {name: 'Game', exact: true}).click();
  await game.getByRole('list', {name: 'Game'}).getByRole('button', {name: 'Start again'}).click();
};

const startAgainChosenByKeys = async (game: Locator): Promise<void> => {
  await game.getByRole('button', {name: 'Game', exact: true}).press('Enter');
  await game.getByRole('list', {name: 'Game'}).getByRole('button', {name: 'Start again'}).press('Enter');
};

const whiteMovesAPawn = async (game: Locator): Promise<void> => {
  await game.getByRole('button', {name: 'e2, white pawn'}).click();
  await game.getByRole('button', {name: 'e4, empty'}).click();
};

const moves = async (game: Locator, ...presses: readonly RegExp[]): Promise<void> => {
  for (const square of presses) await game.getByRole('button', {name: square}).click();
};

const knightsOutAndBack = [/^g1,/, /^f3,/, /^g8,/, /^f6,/, /^f3,/, /^g1,/, /^f6,/, /^g8,/] as const;

test('two players on the Games page see a board of sixty-four squares between them', async ({page}) => {
  await page.goto('games/');
  await siteFrame(page).hydrated();

  const board = page.getByRole('group', {name: 'The board'});

  await expect(board.getByRole('button')).toHaveCount(64);
  await expect(board.getByRole('button', {name: 'e4, empty'})).toBeVisible();
});

test('two players on the Games page find the pieces set up for a game, each named with its square', async ({page}) => {
  await page.goto('games/');
  await siteFrame(page).hydrated();

  const board = page.getByRole('group', {name: 'The board'});

  await expect(board.getByRole('button', {name: 'g1, white knight'})).toBeVisible();
  await expect(board.getByRole('button', {name: 'd8, black queen'})).toBeVisible();
});

test('a player who presses a square steps from it with an arrow key', async ({page}) => {
  await page.goto('games/');
  await siteFrame(page).hydrated();
  const board = page.getByRole('group', {name: 'The board'});

  await board.getByRole('button', {name: /^c7, /}).click();
  await page.keyboard.press('ArrowRight');

  await expect(board.getByRole('button', {name: /^c8, /})).toBeFocused();
});

test('a player moves a pawn by pressing it and then an empty square', async ({page}) => {
  await page.goto('games/');
  await siteFrame(page).hydrated();
  const board = page.getByRole('group', {name: 'The board'});

  await board.getByRole('button', {name: 'e2, white pawn'}).click();
  await board.getByRole('button', {name: 'e4, empty'}).click();

  await expect(board.getByRole('button', {name: 'e4, white pawn', exact: true})).toBeVisible();
  await expect(board.getByRole('button', {name: 'e2, empty'})).toBeVisible();
});

test('a player who picked a pawn up lets go of it with Escape', async ({page}) => {
  await page.goto('games/');
  await siteFrame(page).hydrated();
  const board = page.getByRole('group', {name: 'The board'});
  await board.getByRole('button', {name: 'e2, white pawn'}).click();
  await expect(board.getByRole('button', {name: 'e2, white pawn, picked up'})).toBeVisible();

  await page.keyboard.press('Escape');

  await expect(board.getByRole('button', {name: 'e2, white pawn', exact: true})).toBeVisible();
});

test('a player moves a pawn with the keyboard alone', async ({page}) => {
  await page.goto('games/');
  await siteFrame(page).hydrated();
  const board = page.getByRole('group', {name: 'The board'});
  await page.getByRole('heading', {name: 'Chess club'}).click();
  await page.keyboard.press('Tab');
  await expect(board.getByRole('button', {name: 'e2, white pawn'})).toBeFocused();

  await page.keyboard.press('Enter');
  await expect(board.getByRole('button', {name: 'e2, white pawn, picked up'})).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');

  await expect(board.getByRole('button', {name: 'e4, white pawn', exact: true})).toBeFocused();
  await expect(board.getByRole('button', {name: 'e2, empty'})).toBeVisible();
});

test('two players who start a game read that White is to move', async ({page}) => {
  await page.goto('games/');
  await siteFrame(page).hydrated();
  const game = page.getByRole('region', {name: 'A game of chess for two players at this screen'});

  await expect(game.getByRole('paragraph').filter({hasText: /^White to move$/})).toBeVisible();
});

test('two players read that the turn passes to Black once White moves', async ({page}) => {
  await page.goto('games/');
  await siteFrame(page).hydrated();
  const game = page.getByRole('region', {name: 'A game of chess for two players at this screen'});

  await whiteMovesAPawn(game);

  await expect(game.getByRole('paragraph').filter({hasText: /^Black to move$/})).toBeVisible();
});

test('a player who can’t see the board hears the move and then whose turn it is', async ({page}) => {
  await page.goto('games/');
  await siteFrame(page).hydrated();
  const game = page.getByRole('region', {name: 'A game of chess for two players at this screen'});

  await whiteMovesAPawn(game);

  await expect(game.getByRole('status')).toHaveText('White pawn, e2 to e4. Black to move');
});

test('a player who presses a black piece on White’s move picks nothing up', async ({page}) => {
  await page.goto('games/');
  await siteFrame(page).hydrated();
  const board = page.getByRole('group', {name: 'The board'});

  await board.getByRole('button', {name: 'e7, black pawn'}).click();

  await expect(board.getByRole('button', {name: 'e7, black pawn', exact: true})).toBeFocused();
  await expect(board.getByRole('button', {name: /picked up/})).toHaveCount(0);
});

test('a player takes a black pawn by putting a white one on its square', async ({page}) => {
  await page.goto('games/');
  await siteFrame(page).hydrated();
  const game = page.getByRole('region', {name: 'A game of chess for two players at this screen'});
  await whiteMovesAPawn(game);
  await game.getByRole('button', {name: 'd7, black pawn'}).click();
  await game.getByRole('button', {name: 'd5, empty'}).click();
  await game.getByRole('button', {name: 'e4, white pawn'}).click();

  await game.getByRole('button', {name: 'd5, black pawn'}).click();

  await expect(game.getByRole('button', {name: 'd5, white pawn', exact: true})).toBeVisible();
  await expect(game.getByRole('button', {name: /, black /})).toHaveCount(15);
});

test('a player who picked one pawn up changes their mind and picks another', async ({page}) => {
  await page.goto('games/');
  await siteFrame(page).hydrated();
  const board = page.getByRole('group', {name: 'The board'});
  await board.getByRole('button', {name: 'e2, white pawn'}).click();

  await board.getByRole('button', {name: 'd2, white pawn'}).click();

  await expect(board.getByRole('button', {name: 'd2, white pawn, picked up'})).toBeVisible();
  await expect(board.getByRole('button', {name: 'e2, white pawn', exact: true})).toBeVisible();
  await expect(board.getByRole('button', {name: /, (white|black) /})).toHaveCount(32);
});

test('two players start again and find every piece back where it starts', async ({page}) => {
  await page.goto('games/');
  await siteFrame(page).hydrated();
  const game = page.getByRole('region', {name: 'A game of chess for two players at this screen'});
  await whiteMovesAPawn(game);
  await startAgainChosen(game);

  await page.getByRole('dialog', {name: 'Start again?'}).getByRole('button', {name: 'Start again'}).click();

  await expect(game.getByRole('button', {name: 'e2, white pawn', exact: true})).toBeVisible();
  await expect(game.getByRole('button', {name: 'e4, empty', exact: true})).toBeVisible();
  await expect(game.getByRole('paragraph').filter({hasText: /^White to move$/})).toBeVisible();
});

test('two players who keep playing find the board as it was', async ({page}) => {
  await page.goto('games/');
  await siteFrame(page).hydrated();
  const game = page.getByRole('region', {name: 'A game of chess for two players at this screen'});
  await whiteMovesAPawn(game);
  await startAgainChosen(game);

  await page.getByRole('dialog', {name: 'Start again?'}).getByRole('button', {name: 'Keep playing'}).click();

  await expect(game.getByRole('button', {name: 'e4, white pawn', exact: true})).toBeVisible();
  await expect(game.getByRole('paragraph').filter({hasText: /^Black to move$/})).toBeVisible();
});

test('a player at the keyboard is back on the Game button after each way of keeping the game', async ({page}) => {
  await page.goto('games/');
  await siteFrame(page).hydrated();
  const game = page.getByRole('region', {name: 'A game of chess for two players at this screen'});
  const opener = game.getByRole('button', {name: 'Game', exact: true});
  const keepPlaying = page.getByRole('dialog', {name: 'Start again?'}).getByRole('button', {name: 'Keep playing'});
  await whiteMovesAPawn(game);

  await startAgainChosenByKeys(game);
  await expect(keepPlaying).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(opener).toBeFocused();

  await startAgainChosenByKeys(game);
  await expect(keepPlaying).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(opener).toBeFocused();
});

test('a player resigns on their move, and the page says who won and takes no more moves', async ({page}) => {
  await page.goto('games/');
  await siteFrame(page).hydrated();
  const game = page.getByRole('region', {name: 'A game of chess for two players at this screen'});
  await whiteMovesAPawn(game);

  await game.getByRole('button', {name: 'Game', exact: true}).click();
  await game.getByRole('list', {name: 'Game'}).getByRole('button', {name: 'Black resigns'}).click();

  await expect(game.getByRole('paragraph').filter({hasText: /^Black resigned. White wins.$/})).toBeVisible();
  await game.getByRole('button', {name: 'd7, black pawn'}).press('Enter');
  await expect(game.getByRole('button', {name: 'd7, black pawn', exact: true})).toBeFocused();
  await expect(game.getByRole('button', {name: /picked up/})).toHaveCount(0);
});

test('two players agree a draw, and the page says so and takes no more moves', async ({page}) => {
  await page.goto('games/');
  await siteFrame(page).hydrated();
  const game = page.getByRole('region', {name: 'A game of chess for two players at this screen'});
  await whiteMovesAPawn(game);

  await game.getByRole('button', {name: 'Game', exact: true}).click();
  await game.getByRole('list', {name: 'Game'}).getByRole('button', {name: 'Agree a draw'}).click();

  await expect(game.getByRole('paragraph').filter({hasText: /^The players agreed a draw.$/})).toBeVisible();
  await game.getByRole('button', {name: 'd7, black pawn'}).press('Enter');
  await expect(game.getByRole('button', {name: 'd7, black pawn', exact: true})).toBeFocused();
  await expect(game.getByRole('button', {name: /picked up/})).toHaveCount(0);
});

test('the Game menu closes once a player resigns from it', async ({page}) => {
  await page.goto('games/');
  await siteFrame(page).hydrated();
  const game = page.getByRole('region', {name: 'A game of chess for two players at this screen'});
  const menu = game.getByRole('list', {name: 'Game'});
  await game.getByRole('button', {name: 'Game', exact: true}).click();
  await expect(menu).toBeVisible();

  await menu.getByRole('button', {name: 'White resigns'}).click();

  await expect(game.getByRole('paragraph').filter({hasText: /^White resigned. Black wins.$/})).toBeVisible();
  await expect(menu).toBeHidden();
});

test('a player at the keyboard is back on the Game button after agreeing a draw', async ({page}) => {
  await page.goto('games/');
  await siteFrame(page).hydrated();
  const game = page.getByRole('region', {name: 'A game of chess for two players at this screen'});
  const opener = game.getByRole('button', {name: 'Game', exact: true});
  await opener.press('Enter');

  await game.getByRole('list', {name: 'Game'}).getByRole('button', {name: 'Agree a draw'}).press('Enter');

  await expect(game.getByRole('paragraph').filter({hasText: /^The players agreed a draw.$/})).toBeVisible();
  await expect(opener).toBeFocused();
});

test('a player who presses the other side’s piece reads why it was turned away, until they pick up their own', async ({page}) => {
  await page.goto('games/');
  await siteFrame(page).hydrated();
  const game = page.getByRole('region', {name: 'A game of chess for two players at this screen'});
  const reason = 'That piece is Black’s, and it is White’s move.';

  await game.getByRole('button', {name: 'e7, black pawn'}).click();

  await expect(game.getByRole('paragraph').filter({hasText: reason})).toBeVisible();
  await expect(game.getByRole('status')).toHaveText(`Black pawn, e7. ${reason}`);
  await game.getByRole('button', {name: 'e2, white pawn'}).click();
  await expect(game.getByRole('button', {name: 'e2, white pawn, picked up'})).toBeVisible();
  await expect(game.getByText(reason)).toHaveCount(0);
});

test('a player who presses a piece after the game has ended reads that no piece can move', async ({page}) => {
  await page.goto('games/');
  await siteFrame(page).hydrated();
  const game = page.getByRole('region', {name: 'A game of chess for two players at this screen'});
  await game.getByRole('button', {name: 'Game', exact: true}).click();
  await game.getByRole('list', {name: 'Game'}).getByRole('button', {name: 'Agree a draw'}).click();

  await game.getByRole('button', {name: 'e2, white pawn'}).press('Enter');

  await expect(game.getByRole('paragraph').filter({hasText: 'The game is over, so no piece can move.'})).toBeVisible();
  await expect(game.getByRole('paragraph').filter({hasText: 'The players agreed a draw.'})).toBeVisible();
});

test('a player whose rook is blocked reads how a rook moves, and still holds it', async ({page}) => {
  await page.goto('games/');
  await siteFrame(page).hydrated();
  const game = page.getByRole('region', {name: 'A game of chess for two players at this screen'});
  const reason = 'That move was turned away. A rook moves along its row or its column, '
    + 'and stops at the first piece in its way.';
  await game.getByRole('button', {name: 'a1, white rook'}).click();

  await game.getByRole('button', {name: 'a3, empty'}).click();

  await expect(game.getByRole('paragraph').filter({hasText: reason})).toBeVisible();
  await expect(game.getByRole('status')).toHaveText(`a3. ${reason}`);
  await expect(game.getByRole('button', {name: 'a1, white rook, picked up'})).toBeVisible();
  await expect(game.getByRole('button', {name: 'a3, empty'})).toBeVisible();
});

test('a player who picks up a rook sees where it can go, and takes a piece it can reach', async ({page}) => {
  await page.goto('games/');
  await siteFrame(page).hydrated();
  const board = page.getByRole('group', {name: 'The board'});
  await board.getByRole('button', {name: 'a2, white pawn'}).click();
  await board.getByRole('button', {name: 'a4, empty'}).click();
  await board.getByRole('button', {name: 'b7, black pawn'}).click();
  await board.getByRole('button', {name: 'b5, empty'}).click();
  await board.getByRole('button', {name: 'a4, white pawn'}).click();
  await board.getByRole('button', {name: 'b5, black pawn'}).click();
  await board.getByRole('button', {name: 'e7, black pawn'}).click();
  await board.getByRole('button', {name: 'e5, empty'}).click();

  await board.getByRole('button', {name: 'a1, white rook'}).click();

  await expect(board.getByRole('button', {name: /your piece can move here$/})).toHaveCount(5);
  await board.getByRole('button', {name: 'a7, black pawn, your piece can take here'}).click();
  await expect(board.getByRole('button', {name: 'a7, white rook'})).toBeVisible();
  await expect(board.getByRole('button', {name: /your piece can/})).toHaveCount(0);
});

test('a player in check reads it, and is told when a move does not end it', async ({page}) => {
  await page.goto('games/');
  await siteFrame(page).hydrated();
  const game = page.getByRole('region', {name: 'A game of chess for two players at this screen'});
  const reason = 'That move was turned away. Your king is in check, and that move does not end the check.';
  await whiteMovesAPawn(game);
  await game.getByRole('button', {name: 'f7, black pawn'}).click();
  await game.getByRole('button', {name: 'f6, empty'}).click();
  await game.getByRole('button', {name: 'd1, white queen'}).click();

  await game.getByRole('button', {name: 'h5, empty'}).click();

  await expect(game.getByRole('paragraph').filter({hasText: /^Check. Black to move$/})).toBeVisible();
  await expect(game.getByRole('status')).toHaveText('White queen, d1 to h5. Check. Black to move');
  await expect(game.getByRole('button', {name: 'e8, black king, in check', exact: true})).toBeVisible();
  await game.getByRole('button', {name: 'a7, black pawn'}).click();
  await game.getByRole('button', {name: 'a6, empty'}).click();
  await expect(game.getByRole('paragraph').filter({hasText: reason})).toBeVisible();
  await expect(game.getByRole('button', {name: 'a7, black pawn, picked up'})).toBeVisible();
});

test('a checkmate ends the game, says who won, and leaves only a new game to start', async ({page}) => {
  await page.goto('games/');
  await siteFrame(page).hydrated();
  const game = page.getByRole('region', {name: 'A game of chess for two players at this screen'});
  await game.getByRole('button', {name: 'f2, white pawn'}).click();
  await game.getByRole('button', {name: 'f3, empty'}).click();
  await game.getByRole('button', {name: 'e7, black pawn'}).click();
  await game.getByRole('button', {name: 'e5, empty'}).click();
  await game.getByRole('button', {name: 'g2, white pawn'}).click();
  await game.getByRole('button', {name: 'g4, empty'}).click();
  await game.getByRole('button', {name: 'd8, black queen'}).click();

  await game.getByRole('button', {name: 'h4, empty'}).click();

  await expect(game.getByRole('paragraph').filter({hasText: /^Checkmate. Black wins.$/})).toBeVisible();
  await expect(game.getByRole('status')).toHaveText('Black queen, d8 to h4. Checkmate. Black wins.');
  await game.getByRole('button', {name: 'Game', exact: true}).click();
  await expect(game.getByRole('list', {name: 'Game'}).getByRole('button')).toHaveText(['Start again']);
});

test('two players read their first two moves as one row of the score sheet', async ({page}) => {
  await page.goto('games/');
  await siteFrame(page).hydrated();
  const game = page.getByRole('region', {name: 'A game of chess for two players at this screen'});

  await moves(game, /^g1,/, /^f3,/, /^e7,/, /^e5,/);

  const row = game.getByRole('row').filter({has: page.getByRole('rowheader', {name: '1.'})});
  await expect(row.getByText('Nf3', {exact: true})).toBeVisible();
  await expect(row.getByText('e5', {exact: true})).toBeVisible();
});

test('a player who takes a pawn reads the capture on the score sheet', async ({page}) => {
  await page.goto('games/');
  await siteFrame(page).hydrated();
  const game = page.getByRole('region', {name: 'A game of chess for two players at this screen'});
  await moves(game, /^g1,/, /^f3,/, /^e7,/, /^e5,/);

  await moves(game, /^f3,/, /^e5,/);

  const row = game.getByRole('row').filter({has: page.getByRole('rowheader', {name: '2.'})});
  await expect(row.getByText('Nxe5', {exact: true})).toBeVisible();
});

test('a player who scrolled back through a long game sees the newest move once it is played', async ({page}) => {
  await page.goto('games/');
  await siteFrame(page).hydrated();
  const game = page.getByRole('region', {name: 'A game of chess for two players at this screen'});
  const list = game.getByRole('region', {name: 'Moves so far'});
  for (const _ of Array(10)) await moves(game, ...knightsOutAndBack);
  await list.press('Home');
  await expect(list.getByRole('rowheader', {name: '1.', exact: true})).toBeInViewport();
  await expect(list.getByRole('rowheader', {name: '20.'})).not.toBeInViewport();

  await moves(game, /^e2,/, /^e4,/);

  await expect(list.getByRole('rowheader', {name: '21.'})).toBeInViewport();
  await expect(list.getByText('e4', {exact: true})).toBeInViewport();
});
