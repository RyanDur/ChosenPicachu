import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {
  blockStorage, chessGame, chessMoves, devices, finishedChessGame, openAChessGame, pressTab, siteFrame
} from './__test_support';

const stepNames = ['To the start of the game', 'Back one move', 'Forward one move', 'To the end of the game'];

test.describe('a game of chess on a phone held upright', () => {
  test.beforeEach(async ({page}) => page.setViewportSize(devices.iPhone.viewport));

  test('the up arrow moves toward Black’s side', async ({page}) => {
    await openAChessGame(page);
    await chessGame.square(page, 'e2').focus();

    await page.keyboard.press('ArrowUp');

    await expect(chessGame.square(page, 'e3')).toBeFocused();
  });

  test('the right arrow moves to the next file', async ({page}) => {
    await openAChessGame(page);
    await chessGame.square(page, 'e2').focus();

    await page.keyboard.press('ArrowRight');

    await expect(chessGame.square(page, 'f2')).toBeFocused();
  });

  test('a player who opens an address with the details hidden sees them, with no button to show or hide them', async ({page}) => {
    await page.goto('games/?games-board=new&games-details=hidden');
    await siteFrame(page).hydrated();

    await expect(chessGame.movesCard(page)).toBeVisible();
    await expect(page.getByRole('button', {name: 'Show details'})).toBeHidden();
  });

  test('a player who opens an address with the details hidden claims a draw, and is not told to show them', async ({page}) => {
    const claim = 'This position has come up three times. Either player can claim a draw from the Game menu.';
    const game = chessGame.region(page);
    await page.goto('games/?games-board=new&games-details=hidden');
    await siteFrame(page).hydrated();

    await chessMoves.pressed(chessGame.board(page), ...[
      'g1', 'f3', 'g8', 'f6', 'f3', 'g1', 'f6', 'g8', 'g1', 'f3', 'g8', 'f6', 'f3', 'g1', 'f6', 'g8'
    ].map(name => new RegExp(`^${name},`)));

    await expect(game.getByRole('paragraph').filter({hasText: claim})).toHaveText(claim, {useInnerText: true});
    await expect(game.getByRole('status'))
      .toHaveText(`Black knight, f6 to g8. White to move. ${claim}`, {useInnerText: true});

    await page.getByRole('button', {name: 'Game', exact: true}).click();
    await page.getByRole('button', {name: 'Claim a draw'}).click();

    await expect(chessGame.movesCard(page)
      .getByText('The same position came up three times, and a draw was claimed.')).toBeVisible();
  });

  test('a player who opens an address with the details hidden reads who won on the Moves card alone', async ({page}) => {
    await page.goto('games/?games-board=new&games-details=hidden');
    await siteFrame(page).hydrated();

    await page.getByRole('button', {name: 'Game', exact: true}).click();
    await page.getByRole('button', {name: 'White resigns'}).click();

    await expect(chessGame.movesCard(page).getByText('White resigned. Black wins.')).toBeVisible();
    await expect(page.getByRole('list', {name: 'The two sides'}).getByRole('listitem'))
      .toHaveText(['White', 'Black'], {useInnerText: true});
  });

  test('a player who opens an address with the details hidden reads once that the game is not kept', async ({page}) => {
    const notKept = 'This browser does not let this site keep games, so this one is gone when you leave it.';
    await blockStorage(page);
    await page.goto('games/?games-board=new&games-details=hidden');
    await siteFrame(page).hydrated();

    await chessMoves.pressed(chessGame.board(page), /^e2,/, /^e4,/);

    await expect(chessGame.movesCard(page).getByText(notKept)).toBeVisible();
    await expect(chessGame.region(page).getByRole('paragraph').filter({hasText: notKept})).toHaveCount(1);
  });

  test('a player who picks a pawn up and then widens the window plays it with the arrows as drawn there', async ({page}) => {
    await openAChessGame(page);
    await chessGame.square(page, 'e2').click();
    await page.keyboard.press('ArrowUp');
    await expect(chessGame.square(page, 'e3')).toBeFocused();

    await page.setViewportSize(devices.desktop.viewport);
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Enter');

    await expect(page.getByRole('button', {name: 'e4, white pawn', exact: true})).toBeFocused();
  });

  test('players find one set of steps and one play button, in the group under the board', async ({page}) => {
    await finishedChessGame.opens(page, 6);

    await expect(page.getByRole('button', {name: 'Back one move', exact: true})).toHaveCount(1);
    await expect(page.getByRole('button', {name: /^Play it through/})).toHaveCount(1);
    await expect(chessGame.stepsUnderTheBoard(page).getByRole('button')).toHaveCount(5);
  });

  test('a player goes by Tab from the board to the steps, to play, and then to the Moves card', async ({page}) => {
    await finishedChessGame.opens(page, 6);
    const steps = chessGame.stepsUnderTheBoard(page);
    await chessGame.square(page, 'a6').focus();

    for (const name of [...stepNames, 'Play it through from here']) {
      await pressTab(page);
      await expect(steps.getByRole('button', {name, exact: true})).toBeFocused();
    }
    await pressTab(page);

    await expect(chessGame.movesCard(page).getByRole('button', {name: 'Game', exact: true})).toBeFocused();
  });

  test('the list follows a step pressed under the board', async ({page}) => {
    await finishedChessGame.opensALongOne(page);
    const first = chessGame.movesCard(page).getByRole('button', {name: /^Go to move 1,/});
    const list = page.getByRole('region', {name: 'Moves so far', exact: true});
    await list.scrollIntoViewIfNeeded();
    await expect(first).not.toBeInViewport();

    await chessGame.stepsUnderTheBoard(page).getByRole('button', {name: 'To the start of the game'}).click();
    await list.scrollIntoViewIfNeeded();

    await expect(first).toBeInViewport();
  });

  test('players watch the moves play from under the board, and the focus stays on the button', async ({page}) => {
    await finishedChessGame.opens(page, 9);
    const steps = chessGame.stepsUnderTheBoard(page);

    await steps.getByRole('button', {name: 'Play it through from here'}).press('Enter');

    await expect(steps.getByRole('button', {name: 'Stop'})).toBeFocused();
    await expect(steps.getByRole('button', {name: 'Play it through from the start'})).toBeFocused();
  });
});
