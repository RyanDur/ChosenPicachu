import {expect, Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {chessGame, finishedChessGame} from './__test_support';

const square = (page: Page, name: string) =>
  chessGame.board(page).getByRole('button', {name, exact: true});

const heading = (page: Page) => chessGame.movesCard(page).getByRole('heading', {level: 3});

const inTheList = (page: Page, name: string) =>
  page.getByRole('region', {name: 'Moves so far', exact: true}).getByRole('button', {name, exact: true});

const control = (page: Page, name: string) =>
  page.getByRole('group', {name: 'Go back through the game', exact: true}).getByRole('button', {name, exact: true});

test('players go back one move, and the address names it', async ({page}) => {
  await finishedChessGame.opens(page);

  await control(page, 'Back one move').click();

  await expect(heading(page)).toHaveText('Moves 11 of 12');
  await expect(square(page, 'b7, black pawn')).toBeVisible();
  await expect(page.getByText('White, move 6', {exact: true})).toBeVisible();
  await expect(page).toHaveURL(/games-move=11/);
});

test('players go to the start, where there is nothing to go back to', async ({page}) => {
  await finishedChessGame.opens(page);

  await control(page, 'To the start of the game').click();

  await expect(square(page, 'e2, white pawn')).toBeVisible();
  await expect(control(page, 'Back one move')).toBeDisabled();
});

test('players press a move in the list, and reload to the same move', async ({page}) => {
  await finishedChessGame.opens(page);

  await inTheList(page, 'Go to move 4, knight to c6, Nc6').click();
  await expect(heading(page)).toHaveText('Moves 4 of 12');
  await expect(page).toHaveURL(/games-move=4/);
  await page.reload();

  await expect(heading(page)).toHaveText('Moves 4 of 12');
  await expect(inTheList(page, 'Go to move 4, knight to c6, Nc6')).toHaveAttribute('aria-current', 'true');
});

test('players open a link to a move', async ({page}) => {
  await finishedChessGame.opens(page, 5);

  await expect(heading(page)).toHaveText('Moves 5 of 12');
  await expect(square(page, 'b5, white bishop')).toBeVisible();
});

test('players hold an arrow through a long game, and the address ends on the move shown', async ({page}) => {
  await finishedChessGame.opensALongOne(page, 0);

  await control(page, 'Forward one move').focus();
  for (let press = 0; press < 120; press++) await page.keyboard.press('Enter');

  await expect(heading(page)).toHaveText('Moves 120 of 150');
  await expect(page).toHaveURL(/games-move=120/);
});

test('players watch the moves play to the end', async ({page}) => {
  await finishedChessGame.opens(page, 9);

  await control(page, 'Play it through from here').press('Enter');

  await expect(control(page, 'Stop')).toBeFocused();
  await expect(heading(page)).toHaveText('Moves 12 of 12');
  await expect(control(page, 'Play it through from the start')).toBeFocused();
  await expect(square(page, 'b5, black pawn')).toBeVisible();
});

test('players stop the moves from the line', async ({page}) => {
  await finishedChessGame.opens(page, 5);
  await control(page, 'Play it through from here').click();

  await page.getByRole('slider', {name: 'Move shown'}).press('Home');

  await expect(control(page, 'Play it through from here')).toBeVisible();
  await expect(heading(page)).toHaveText('Moves 0 of 12');
});

test('players reload while the moves play, and find them stopped', async ({page}) => {
  await finishedChessGame.opens(page, 2);
  await control(page, 'Play it through from here').click();
  await expect(page).not.toHaveURL(/games-move=2$/);

  await page.reload();

  await expect(control(page, 'Play it through from here')).toBeVisible();
  await expect(page).toHaveURL(/games-move=\d+$/);
});

test('players leave while the moves play, and the dashboard stays', async ({page}) => {
  await finishedChessGame.opens(page, 2);
  await control(page, 'Play it through from here').click();
  await expect(heading(page)).not.toHaveText('Moves 2 of 12');

  await page.getByRole('button', {name: 'Game', exact: true}).click();
  await page.getByRole('link', {name: 'Back to the dashboard', exact: true}).click();

  await expect(page.getByRole('region', {name: 'Play', exact: true})).toBeVisible();
  await expect(page).not.toHaveURL(/games-move/);
});

test('the moves stop when another tab changes the game', async ({page, context}) => {
  await finishedChessGame.opens(page, 2);
  await control(page, 'Play it through from here').click();
  await expect(control(page, 'Stop')).toBeVisible();

  await finishedChessGame.opensALongOne(await context.newPage());

  await expect(heading(page)).toHaveText(/of 150$/);
  await expect(control(page, 'Play it through from here')).toBeVisible();
});

test('players at a desk find one set of steps and one play button, in the Moves card', async ({page}) => {
  await finishedChessGame.opens(page, 6);

  await expect(page.getByRole('button', {name: 'Back one move', exact: true})).toHaveCount(1);
  await expect(page.getByRole('button', {name: /^Play it through/})).toHaveCount(1);
  await expect(control(page, 'Play it through from here')).toBeVisible();
});
