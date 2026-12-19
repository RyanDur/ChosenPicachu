import {expect, Locator, Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {accessibilityTree, chessMoves, openAChessGame, pressTab} from './__test_support';

const board = (page: Page): Locator => page.getByRole('group', {name: 'The board'});

const movesCard = (page: Page): Locator => page.getByRole('region', {name: 'Moves', exact: true});

const square = (page: Page, name: string): Locator => board(page).getByRole('button', {name: new RegExp(`^${name},`)});

test('a player who hides the details leaves the board by Tab without meeting the Game menu', async ({page}) => {
  await openAChessGame(page);

  await page.getByRole('button', {name: 'Hide details'}).click();
  await expect(movesCard(page)).toBeHidden();
  await square(page, 'e2').focus();
  await expect(square(page, 'e2')).toBeFocused();
  await pressTab(page);

  const hiddenGameMenu = page.getByRole('button', {includeHidden: true}).filter({hasText: /^Game/});
  await expect(hiddenGameMenu).not.toBeFocused();
  await expect(hiddenGameMenu).toBeHidden();
});

test('a player who can’t see the board still hears a move while the details are hidden', async ({page}) => {
  await openAChessGame(page);
  await page.getByRole('button', {name: 'Hide details'}).click();
  await expect(movesCard(page)).toBeHidden();

  await chessMoves.pressed(board(page), /^e2,/, /^e4,/);

  await expect(page.getByRole('region', {name: 'A game of chess for two players at this screen'}).getByRole('status'))
    .toHaveText('White pawn, e2 to e4. Black to move');
});

test('a player who shows the details again has the Game menu back, one Tab from the board', async ({page}) => {
  await openAChessGame(page);
  await page.getByRole('button', {name: 'Hide details'}).click();
  await expect(movesCard(page)).toBeHidden();

  await page.getByRole('button', {name: 'Show details'}).click();
  await expect(movesCard(page)).toBeVisible();
  await square(page, 'e2').focus();
  await pressTab(page);

  await expect(page.getByRole('button', {name: 'Game', exact: true})).toBeFocused();
});

test('hiding the details from the keyboard closes an open Game menu', async ({page}) => {
  await openAChessGame(page);
  await page.getByRole('button', {name: 'Game', exact: true}).press('Enter');
  await expect(page.getByRole('button', {name: 'Agree a draw'})).toBeVisible();

  await page.getByRole('button', {name: 'Hide details'}).press('Enter');
  await expect(movesCard(page)).toBeHidden();
  await page.getByRole('button', {name: 'Show details'}).press('Enter');
  await expect(movesCard(page)).toBeVisible();

  await expect(page.getByRole('button', {name: 'Agree a draw'})).toBeHidden();
});

test('a screen reader is told the details are expanded while they show, and collapsed while they are hidden', async ({
  page, browserName
}) => {
  test.skip(browserName !== 'chromium', 'only Chromium\'s DevTools protocol reads what a screen reader is told');
  await openAChessGame(page);
  await expect(movesCard(page)).toBeVisible();
  await expect.poll(() => accessibilityTree.saysExpanded(page, 'Hide details')).toBe(true);

  await page.getByRole('button', {name: 'Hide details'}).click();
  await expect(movesCard(page)).toBeHidden();

  await expect.poll(() => accessibilityTree.saysExpanded(page, 'Show details')).toBe(false);
});
