import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {siteFrame} from './__test_support';

test('two players on the Games page see a board of sixty-four squares between them', async ({page}) => {
  await page.goto('games/');
  await siteFrame(page).hydrated();

  const board = page.getByRole('group', {name: 'The board'});

  await expect(board.getByRole('button')).toHaveCount(64);
  await expect(board.getByRole('button', {name: 'h1, empty'})).toBeVisible();
});
