import {expect, Locator, Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {openAChessGame, siteFrame} from './__test_support';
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
