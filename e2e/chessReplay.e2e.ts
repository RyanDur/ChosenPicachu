import {expect, type Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {chessDashboard, chessGame, finishedChessGame, scrolling} from './__test_support';

test('players go back one move, and the address names it', {tag: ['@chromium', '@firefox', '@webkit', '@serverRendered']}, async ({page}) => {
  await finishedChessGame.opens(page);

  await chessGame.step(page, 'Back one move').click();

  await expect(chessGame.moveShown(page)).toHaveText('Moves 11 of 12');
  await expect(chessGame.piece(page, 'b7, black pawn')).toBeVisible();
  await expect(chessGame.sideToMove(page, 'White, move 6')).toBeVisible();
  await expect(page).toHaveURL(/games-move=11/);
});

test('players go to the start, where there is nothing to go back to', async ({page}) => {
  await finishedChessGame.opens(page);

  await chessGame.step(page, 'To the start of the game').click();

  await expect(chessGame.piece(page, 'e2, white pawn')).toBeVisible();
  await expect(chessGame.step(page, 'Back one move')).toBeDisabled();
});

test('players press a move in the list, and reload to the same move', {tag: ['@chromium', '@firefox', '@webkit', '@serverRendered']}, async ({page}) => {
  await finishedChessGame.opens(page);

  await chessGame.moveListed(page, 'Go to move 4, knight to c6, Nc6').click();
  await expect(chessGame.moveShown(page)).toHaveText('Moves 4 of 12');
  await expect(page).toHaveURL(/games-move=4/);
  await page.reload();

  await expect(chessGame.moveShown(page)).toHaveText('Moves 4 of 12');
  await expect(chessGame.moveListed(page, 'Go to move 4, knight to c6, Nc6')).toHaveAttribute('aria-current', 'step');
});

const opensAtMoveThreeAndGoesToTheEndOfTheList = async (page: Page): Promise<void> => {
  await finishedChessGame.opensALongOne(page, 3);
  await chessGame.focusesTheLastMoveListed(page);
  await expect(chessGame.moveListedAt(page, 3)).not.toBeInViewport();
};

test('players reload on an early move of a long game with the list elsewhere, and it opens at that move', async ({page}) => {
  await opensAtMoveThreeAndGoesToTheEndOfTheList(page);

  await page.reload();

  await expect(chessGame.moveListedAt(page, 3)).toBeInViewport();
});

test('players who leave an early move of a long game with the list elsewhere come Back to it at that move', async ({page}) => {
  await opensAtMoveThreeAndGoesToTheEndOfTheList(page);
  await chessGame.returnsToTheDashboard(page);

  await page.goBack();

  await expect(chessGame.moveShown(page)).toHaveText('Moves 3 of 150');
  await expect(chessGame.moveListedAt(page, 3)).toBeInViewport();
});

test('players step through a long game by its arrows and its slider, and the list follows', async ({page}) => {
  await finishedChessGame.opensALongOne(page);
  await expect(chessGame.moveListedAt(page, 150)).toBeInViewport();

  await chessGame.step(page, 'To the start of the game').click();
  await expect(chessGame.moveListedAt(page, 1)).toBeInViewport();

  await chessGame.moveLine(page).press('End');
  await expect(chessGame.moveListedAt(page, 150)).toBeInViewport();
});

test('players who go up the list by keyboard stay there until they step', async ({page}) => {
  await finishedChessGame.opensALongOne(page);
  await chessGame.focusesTheFirstMoveListed(page);
  await expect(chessGame.moveListedAt(page, 1)).toBeInViewport();
  await expect(chessGame.moveListedAt(page, 149)).not.toBeInViewport();

  await chessGame.step(page, 'Back one move').click();

  await expect(chessGame.moveListedAt(page, 149)).toBeInViewport();
});

test('players step under the board with the list below the screen, and it follows with the page where it was', {tag: ['@chromium', '@firefox']}, async ({page}) => {
  await page.setViewportSize({width: 390, height: 400});
  await finishedChessGame.opensALongOne(page);
  await chessGame.stepUnderTheBoard(page, 'Forward one move').scrollIntoViewIfNeeded();
  const where = await scrolling.documentY(page);

  await chessGame.stepUnderTheBoard(page, 'To the start of the game').click();

  await expect(chessGame.moveShown(page)).toHaveText('Moves 0 of 150');
  await expect.poll(() => scrolling.documentY(page)).toBe(where);
  await chessGame.moveLine(page).scrollIntoViewIfNeeded();
  await expect(chessGame.moveListedAt(page, 1)).toBeInViewport();
});

test('players open a link to a move', async ({page}) => {
  await finishedChessGame.opens(page, 5);

  await expect(chessGame.moveShown(page)).toHaveText('Moves 5 of 12');
  await expect(chessGame.piece(page, 'b5, white bishop')).toBeVisible();
});

test('players hold an arrow through a long game, and the address ends on the move shown', {tag: '@webkit'}, async ({page}) => {
  await finishedChessGame.opensALongOne(page, 0);

  await chessGame.step(page, 'Forward one move').focus();
  for (let press = 0; press < 120; press++) await page.keyboard.press('Enter');

  await expect(chessGame.moveShown(page)).toHaveText('Moves 120 of 150');
  await expect(page).toHaveURL(/games-move=120/);
});

test('players watch the moves play to the end', {tag: ['@chromium', '@firefox', '@webkit', '@serverRendered']}, async ({page}) => {
  await finishedChessGame.opens(page, 9);

  await chessGame.step(page, 'Play it through from here').press('Enter');

  await expect(chessGame.step(page, 'Stop')).toBeFocused();
  await expect(chessGame.moveShown(page)).toHaveText('Moves 12 of 12');
  await expect(chessGame.step(page, 'Play it through from the start')).toBeFocused();
  await expect(chessGame.piece(page, 'b5, black pawn')).toBeVisible();
});

test('players stop the moves from the line', async ({page}) => {
  await finishedChessGame.opens(page, 5);
  await chessGame.step(page, 'Play it through from here').click();

  await chessGame.moveLine(page).press('Home');

  await expect(chessGame.step(page, 'Play it through from here')).toBeVisible();
  await expect(chessGame.moveShown(page)).toHaveText('Moves 0 of 12');
});

test('players reload while the moves play, and find them stopped', async ({page}) => {
  await finishedChessGame.opens(page, 2);
  await chessGame.step(page, 'Play it through from here').click();
  await expect(page).not.toHaveURL(/games-move=2$/);

  await page.reload();

  await expect(chessGame.step(page, 'Play it through from here')).toBeVisible();
  await expect(page).toHaveURL(/games-move=\d+$/);
});

test('players leave while the moves play, and the dashboard stays', async ({page}) => {
  await finishedChessGame.opens(page, 2);
  await chessGame.step(page, 'Play it through from here').click();
  await expect(chessGame.moveShown(page)).not.toHaveText('Moves 2 of 12');

  await chessGame.returnsToTheDashboard(page);

  await expect(chessDashboard.playRegion(page)).toBeVisible();
  await expect(page).not.toHaveURL(/games-move/);
});

test('the moves stop when another tab changes the game', async ({page, context}) => {
  await finishedChessGame.opens(page, 2);
  await chessGame.step(page, 'Play it through from here').click();
  await expect(chessGame.step(page, 'Stop')).toBeVisible();

  await finishedChessGame.opensALongOne(await context.newPage());

  await expect(chessGame.moveShown(page)).toHaveText(/of 150$/);
  await expect(chessGame.step(page, 'Play it through from here')).toBeVisible();
});

test('players at a desk find one set of steps and one play button, in the Moves card', async ({page}) => {
  await finishedChessGame.opens(page, 6);

  await expect(chessGame.waysBackOneMove(page)).toHaveCount(1);
  await expect(chessGame.waysToPlayItThrough(page)).toHaveCount(1);
  await expect(chessGame.step(page, 'Play it through from here')).toBeVisible();
});
