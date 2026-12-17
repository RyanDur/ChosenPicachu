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
