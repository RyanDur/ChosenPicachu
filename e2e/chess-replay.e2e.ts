import {expect, Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {finishedChessGame} from './__test_support';

const square = (page: Page, name: string) =>
  page.getByRole('group', {name: 'The board'}).getByRole('button', {name, exact: true});

const title = (page: Page) => page.getByRole('region', {name: 'Moves', exact: true}).getByRole('heading', {level: 3});

const inTheList = (page: Page, name: string) =>
  page.getByRole('region', {name: 'Moves so far', exact: true}).getByRole('button', {name, exact: true});

const arrow = (page: Page, name: string) =>
  page.getByRole('group', {name: 'Go back through the game', exact: true}).getByRole('button', {name, exact: true});

test('players go back one move, and the address names it', async ({page}) => {
  await finishedChessGame.opens(page);

  await arrow(page, 'Back one move').click();

  await expect(title(page)).toHaveText('Moves 11 of 12');
  await expect(square(page, 'b7, black pawn')).toBeVisible();
  await expect(page.getByText('White, move 6', {exact: true})).toBeVisible();
  await expect(page).toHaveURL(/games-move=11/);
});

test('players go to the start, where there is nothing to go back to', async ({page}) => {
  await finishedChessGame.opens(page);

  await arrow(page, 'To the start of the game').click();

  await expect(square(page, 'e2, white pawn')).toBeVisible();
  await expect(arrow(page, 'Back one move')).toBeDisabled();
});

test('players press a move in the list, and reload to the same move', async ({page}) => {
  await finishedChessGame.opens(page);

  await inTheList(page, 'Go to move 4, knight to c6, Nc6').click();
  await expect(title(page)).toHaveText('Moves 4 of 12');
  await expect(page).toHaveURL(/games-move=4/);
  await page.reload();

  await expect(title(page)).toHaveText('Moves 4 of 12');
  await expect(inTheList(page, 'Go to move 4, knight to c6, Nc6')).toHaveAttribute('aria-current', 'true');
});

test('players open a link to a move', async ({page}) => {
  await finishedChessGame.opens(page, 5);

  await expect(title(page)).toHaveText('Moves 5 of 12');
  await expect(square(page, 'b5, white bishop')).toBeVisible();
});

test('players hold an arrow through a long game, and the address ends on the move shown', async ({page}) => {
  await finishedChessGame.opensALongOne(page, 0);

  await arrow(page, 'Forward one move').focus();
  for (let step = 0; step < 120; step++) await page.keyboard.press('Enter');

  await expect(title(page)).toHaveText('Moves 120 of 150');
  await expect(page).toHaveURL(/games-move=120/);
});
