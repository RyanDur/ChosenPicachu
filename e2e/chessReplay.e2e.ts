import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {chessGame, finishedChessGame, scrolling} from './__test_support';

test('players look through a long game, and its list is at the move shown but where they take it themselves', async ({page}) => {
  await finishedChessGame.opensALongOne(page);
  await expect(chessGame.moveListedAt(page, 150)).toBeInViewport();

  await test.step('step by the arrows and the slider, and the list follows', async () => {
    await chessGame.step(page, 'To the start of the game').click();
    await expect(chessGame.moveListedAt(page, 1)).toBeInViewport();
    await chessGame.moveLine(page).press('End');

    await expect(chessGame.moveListedAt(page, 150)).toBeInViewport();
  });

  await test.step('go up the list by keyboard, and stay there until they step', async () => {
    await chessGame.focusesTheFirstMoveListed(page);
    await expect(chessGame.moveListedAt(page, 1)).toBeInViewport();
    await expect(chessGame.moveListedAt(page, 149)).not.toBeInViewport();
    await chessGame.step(page, 'Back one move').click();

    await expect(chessGame.moveListedAt(page, 149)).toBeInViewport();
  });

  await test.step('press an early move, take the list elsewhere and reload, and it opens at that move', async () => {
    await chessGame.moveListedAt(page, 3).click();
    await expect(page).toHaveURL(/games-move=3(&|#|$)/);
    await chessGame.focusesTheLastMoveListed(page);
    await expect(chessGame.moveListedAt(page, 3)).not.toBeInViewport();
    await page.reload();

    await expect(chessGame.moveListedAt(page, 3)).toBeInViewport();
  });

  await test.step('take it elsewhere again and leave, and come Back to that move', async () => {
    await chessGame.focusesTheLastMoveListed(page);
    await expect(chessGame.moveListedAt(page, 3)).not.toBeInViewport();
    await chessGame.returnsToTheDashboard(page);
    await page.goBack();

    await expect(chessGame.moveShown(page)).toHaveText('Moves 3 of 150');
    await expect(chessGame.moveListedAt(page, 3)).toBeInViewport();
  });
});

test('players step under the board with the list below the screen, and it follows with the page where it was', {tag: '@firefox'}, async ({page}) => {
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

test('players hold an arrow through a long game, and the address ends on the move shown', {tag: '@webkit'}, async ({page}) => {
  await finishedChessGame.opensALongOne(page, 0);

  await chessGame.step(page, 'Forward one move').focus();
  for (let press = 0; press < 120; press++) await page.keyboard.press('Enter');

  await expect(chessGame.moveShown(page)).toHaveText('Moves 120 of 150');
  await expect(page).toHaveURL(/games-move=120/);
});

test('players stop the moves from the line', async ({page}) => {
  await finishedChessGame.opens(page, 5);
  await chessGame.step(page, 'Play it through from here').click();

  await chessGame.moveLine(page).press('Home');

  await expect(chessGame.step(page, 'Play it through from here')).toBeVisible();
  await expect(chessGame.moveShown(page)).toHaveText('Moves 0 of 12');
});

test('players at a desk find one set of steps and one play button, in the Moves card', async ({page}) => {
  await finishedChessGame.opens(page, 6);

  await expect(chessGame.waysBackOneMove(page)).toHaveCount(1);
  await expect(chessGame.waysToPlayItThrough(page)).toHaveCount(1);
  await expect(chessGame.step(page, 'Play it through from here')).toBeVisible();
});
