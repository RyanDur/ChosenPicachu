import {expect, Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {chessGame, pillSwitch, playerSeat, siteFrame, standInGames, standInLichess} from './__test_support';

const opens = async (page: Page, address: string): Promise<void> => {
  await page.goto(address);
  await siteFrame(page).hydrated();
};

const startsAGame = async (page: Page, color: 'white' | 'black' = 'white'): Promise<void> => {
  await pillSwitch(page, 'Players').choose('1 player');
  await pillSwitch(page, 'Computer level').choose('3');
  await pillSwitch(page, 'You play').choose(color);
  await page.getByRole('button', {name: 'Start a game'}).click();
  await expect(chessGame.board(page)).toBeVisible();
};

const says = (page: Page, words: string) => chessGame.movesCard(page).getByText(words);

const pawnOnE4 = (page: Page) => chessGame.square(page, 'e4').and(page.getByRole('button', {name: 'e4, white pawn'}));

test.beforeEach(({context}) => standInLichess.answersFor(context, 'Ryan_D'));

test('a signed-in player starts a game against the computer, and it is their move', async ({page, context}) => {
  await standInGames.opensFor(context);
  await opens(page, 'games/');
  await playerSeat.signsIn(page);

  await startsAGame(page);

  await expect(says(page, 'Your move. You play white.')).toBeVisible();
});

test('a signed-in player who asks for black waits for the computer’s first move', async ({page, context}) => {
  const game = await standInGames.opensFor(context, {side: 'black'});
  await opens(page, 'games/');
  await playerSeat.signsIn(page);

  await startsAGame(page, 'black');
  await expect(says(page, 'Computer to move. You play black.')).toBeVisible();
  game.plays('e2e4');

  await expect(says(page, 'Your move. You play black.')).toBeVisible();
});

test('a player who reloads is still in their game against the computer', async ({page, context}) => {
  await standInGames.opensFor(context);
  await opens(page, 'games/');
  await playerSeat.signsIn(page);
  await startsAGame(page);

  await page.reload();

  await expect(says(page, 'Your move. You play white.')).toBeVisible();
});

test('a player who goes Back from a game against the computer finds it among their boards', async ({page, context}) => {
  await standInGames.opensFor(context);
  await opens(page, 'games/');
  await playerSeat.signsIn(page);
  await startsAGame(page);

  await page.goBack();

  await expect(page.getByRole('list', {name: 'Your boards'})).toContainText('computer, level 3');
});

test('a signed-out player can choose a level, and is asked to sign in to play', async ({page}) => {
  await opens(page, 'games/');
  await pillSwitch(page, 'Players').choose('1 player');

  await pillSwitch(page, 'Computer level').choose('5');

  await expect(pillSwitch(page, 'Computer level').pill('5')).toBeChecked();
  await expect(page.getByRole('button', {name: 'Sign in to play'})).toBeVisible();
});

test('a signed-out player who opens a game’s address signs in and is at its board', async ({page, context}) => {
  const game = await standInGames.opensFor(context, {side: 'black'});
  game.plays('e2e4');
  await opens(page, standInGames.address);
  await page.getByRole('region', {name: 'Boards'}).getByRole('button', {name: 'Sign in'}).click();

  await playerSeat.goesOn(page);
  await standInLichess.saysYes(page);

  await expect(says(page, 'Your move. You play black.')).toBeVisible();
  await expect(pawnOnE4(page)).toBeVisible();
});

test('a game goes on in a second tab when the first one closes', async ({page, context}) => {
  const game = await standInGames.opensFor(context);
  await game.answersAMoveWith('g8f6');
  await opens(page, 'games/');
  await playerSeat.signsIn(page, {keep: true});
  await startsAGame(page);
  const other = await context.newPage();
  await opens(other, standInGames.address);
  await chessGame.square(other, 'e2').click();
  await chessGame.square(other, 'e4').click();
  await expect(pawnOnE4(page)).toBeVisible();
  await expect(chessGame.square(other, 'f6')).toHaveAccessibleName('f6, black knight');

  await page.close();
  game.plays('d2d4');
  game.plays('e7e5');

  await expect(chessGame.square(other, 'e5')).toHaveAccessibleName('e5, black pawn');
  await expect(says(other, 'Your move. You play white.')).toBeVisible();
});

test('a player makes a move, and the computer answers it', async ({page, context}) => {
  const game = await standInGames.opensFor(context);
  await game.answersAMoveWith('g8f6');
  await opens(page, 'games/');
  await playerSeat.signsIn(page);
  await startsAGame(page);

  await chessGame.square(page, 'e2').click();
  await chessGame.square(page, 'e4').click();

  await expect(chessGame.square(page, 'f6')).toHaveAccessibleName('f6, black knight');
  await expect(pawnOnE4(page)).toBeVisible();
  await expect(says(page, 'Your move. You play white.')).toBeVisible();
});

test('a player whose pawn reaches the last row against the computer chooses what it becomes', async ({page, context}) => {
  const game = await standInGames.opensFor(context);
  await game.answersAMoveWith('g8f6');
  ['a2a4', 'b7b5', 'a4b5', 'a7a6', 'b5a6', 'c8b7', 'a6b7', 'b8c6'].forEach(game.plays);
  await opens(page, 'games/');
  await playerSeat.signsIn(page);
  await startsAGame(page);
  await expect(chessGame.square(page, 'b7')).toHaveAccessibleName('b7, white pawn');
  await chessGame.square(page, 'b7').click();
  await chessGame.square(page, 'a8').click();

  await chessGame.becomes(page, 'Queen');

  await expect(chessGame.square(page, 'f6')).toHaveAccessibleName('f6, black knight');
  await expect(chessGame.square(page, 'a8')).toHaveAccessibleName('a8, white queen');
});

test('a player the computer mates is told who won, and no piece can be picked up', async ({page, context}) => {
  const game = await standInGames.opensFor(context);
  await game.answersAMoveWithMate('d8h4');
  ['f2f3', 'e7e5'].forEach(game.plays);
  await opens(page, 'games/');
  await playerSeat.signsIn(page);
  await startsAGame(page);
  await expect(chessGame.square(page, 'e5')).toHaveAccessibleName('e5, black pawn');

  await chessGame.square(page, 'g2').click();
  await chessGame.square(page, 'g4').click();

  await expect(says(page, 'Checkmate. The computer wins.')).toBeVisible();
  await expect(chessGame.square(page, 'b1')).toBeDisabled();
});

test('a player resigns, and still finds how the game ended among their boards', async ({page, context}) => {
  const game = await standInGames.opensFor(context);
  await game.takesAResignation();
  ['e2e4', 'e7e5'].forEach(game.plays);
  await opens(page, 'games/');
  await playerSeat.signsIn(page);
  await startsAGame(page);
  await expect(chessGame.square(page, 'e5')).toHaveAccessibleName('e5, black pawn');

  await chessGame.opensTheMenu(page);
  await page.getByRole('button', {name: 'Resign'}).click();
  await expect(says(page, 'You resigned. The computer wins.')).toBeVisible();
  await page.goBack();

  await expect(page.getByRole('list', {name: 'Your boards'})).toContainText('You resigned. The computer wins.');
});

test('a player plays the computer again, and the finished game is a step back', async ({page, context}) => {
  const game = await standInGames.opensFor(context);
  await game.takesAResignation();
  await opens(page, 'games/');
  await playerSeat.signsIn(page);
  await startsAGame(page);
  await chessGame.opensTheMenu(page);
  await page.getByRole('button', {name: 'Resign'}).click();
  await expect(says(page, 'You resigned. The computer wins.')).toBeVisible();
  const next = await standInGames.opensFor(context, {id: 'aNewGame'});
  next.plays('e2e4');

  await chessGame.opensTheMenu(page);
  await page.getByRole('button', {name: 'Play again'}).click();

  await expect(page).toHaveURL(/games-board=aNewGame/);
  await expect(chessGame.square(page, 'e4')).toHaveAccessibleName('e4, white pawn');
  await page.goBack();
  await expect(says(page, 'You resigned. The computer wins.')).toBeVisible();
});

test('a player sets a clock in its menu, and finds it on the card of the game', async ({page, context}) => {
  await standInGames.opensFor(context);
  await opens(page, 'games/');
  await playerSeat.signsIn(page);

  await page.getByRole('button', {name: /^The clock: no clock/}).click();
  await page.getByText('whole game', {exact: true}).click();
  await page.getByRole('spinbutton', {name: 'Each player starts with'}).fill('10');
  await page.getByRole('button', {name: 'Done'}).click();
  await expect(page.getByRole('button', {name: /^The clock: 10 minutes each/})).toBeVisible();
  await startsAGame(page);
  await page.goBack();

  await expect(page.getByRole('list', {name: 'Your boards'})).toContainText('10 minutes each');
});

test('a move Lichess turns away goes back, and the page says so', async ({page, context}) => {
  const game = await standInGames.opensFor(context);
  await game.turnsMovesAway();
  await opens(page, 'games/');
  await playerSeat.signsIn(page);
  await startsAGame(page);

  await chessGame.square(page, 'e2').click();
  await chessGame.square(page, 'e4').click();

  await expect(page.getByRole('paragraph').filter({hasText: 'Lichess did not allow that move'})).toBeVisible();
  await expect(chessGame.square(page, 'e2')).toHaveAccessibleName('e2, white pawn');
});
