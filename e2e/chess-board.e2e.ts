import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {siteFrame} from './__test_support';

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
  await board.getByRole('button', {name: 'e2, white pawn'}).focus();
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('ArrowDown');

  await page.keyboard.press('Enter');
  await expect(board.getByRole('button', {name: 'e2, white pawn, picked up'})).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');

  await expect(board.getByRole('button', {name: 'e4, white pawn', exact: true})).toBeFocused();
  await expect(board.getByRole('button', {name: 'e2, empty'})).toBeVisible();
});
