import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {blockStorage, chessDashboard, chessGame, chessMoves, devices, openAChessGame, siteFrame} from './__test_support';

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
      .toHaveText(['White 15:00', 'Black 15:00'], {useInnerText: true});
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
});

test.describe('the Games page on a phone held upright', () => {
  test.beforeEach(async ({page}) => page.setViewportSize(devices.iPhone.viewport));

  test('every choice on the New game card is in view without scrolling sideways', async ({page}) => {
    await chessDashboard.opens(page);

    for (const choice of await chessDashboard.newGameChoices(page).all()) {
      await choice.scrollIntoViewIfNeeded();
      await expect(choice).toBeInViewport({ratio: 1});
    }
  });

  test('the clock menu shows both of its labels in full', async ({page}) => {
    await chessDashboard.opens(page);

    await chessDashboard.opensTheClock(page);

    for (const label of ['Each player starts with', 'Added after each move']) {
      const shown = chessDashboard.saysInTheClockMenu(page, label);
      await shown.scrollIntoViewIfNeeded();
      await expect(shown).toBeInViewport({ratio: 1});
    }
  });
});
