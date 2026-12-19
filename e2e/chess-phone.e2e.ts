import {expect, Locator, Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {chessMoves, openAChessGame, siteFrame} from './__test_support';
import {devices} from './__test_support/devices';

const square = (page: Page, name: string): Locator =>
  page.getByRole('group', {name: 'The board'}).getByRole('button', {name: new RegExp(`^${name},`)});

test.describe('a game of chess on a phone held upright', () => {
  test.beforeEach(async ({page}) => page.setViewportSize(devices.iPhone.viewport));

  test('the up arrow moves toward Black’s side', async ({page}) => {
    await openAChessGame(page);
    await square(page, 'e2').focus();

    await page.keyboard.press('ArrowUp');

    await expect(square(page, 'e3')).toBeFocused();
  });

  test('the right arrow moves to the next file', async ({page}) => {
    await openAChessGame(page);
    await square(page, 'e2').focus();

    await page.keyboard.press('ArrowRight');

    await expect(square(page, 'f2')).toBeFocused();
  });

  test('a player who opens an address with the details hidden sees them, with no button to hide them', async ({page}) => {
    await page.goto('games/?games-board=new&games-details=hidden');
    await siteFrame(page).hydrated();

    await expect(page.getByRole('region', {name: 'Moves', exact: true})).toBeVisible();
    await expect(page.getByRole('button', {name: 'Show details'})).toBeHidden();
  });

  test('a player who opens an address with the details hidden claims a draw, and is not told to show them', async ({page}) => {
    const claim = 'This position has come up three times. Either player can claim a draw from the Game menu.';
    const game = page.getByRole('region', {name: 'A game of chess for two players at this screen'});
    await page.goto('games/?games-board=new&games-details=hidden');
    await siteFrame(page).hydrated();

    await chessMoves.pressed(page.getByRole('group', {name: 'The board'}), ...[
      'g1', 'f3', 'g8', 'f6', 'f3', 'g1', 'f6', 'g8', 'g1', 'f3', 'g8', 'f6', 'f3', 'g1', 'f6', 'g8'
    ].map(name => new RegExp(`^${name},`)));

    await expect(game.getByRole('paragraph').filter({hasText: claim})).toHaveText(claim, {useInnerText: true});
    await expect(game.getByRole('status'))
      .toHaveText(`Black knight, f6 to g8. White to move. ${claim}`, {useInnerText: true});

    await page.getByRole('button', {name: 'Game', exact: true}).click();
    await page.getByRole('button', {name: 'Claim a draw'}).click();

    await expect(page.getByRole('region', {name: 'Moves', exact: true})
      .getByText('The same position came up three times, and a draw was claimed.')).toBeVisible();
  });

  test('a player who picks a pawn up and then widens the window plays it with the arrows as drawn there', async ({page}) => {
    await openAChessGame(page);
    await square(page, 'e2').click();
    await page.keyboard.press('ArrowUp');
    await expect(square(page, 'e3')).toBeFocused();

    await page.setViewportSize(devices.desktop.viewport);
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Enter');

    await expect(page.getByRole('button', {name: 'e4, white pawn', exact: true})).toBeFocused();
  });
});
