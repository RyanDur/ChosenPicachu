import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {chessGame, devices, finishedChessGame, tabKey} from './__test_support';

test.describe('a finished game of chess on a phone held upright', () => {
  test.beforeEach(async ({page}) => page.setViewportSize(devices.iPhone.viewport));

  test('a player goes by Tab from the board through the one set of steps to the Moves card', async ({page}) => {
    await finishedChessGame.opens(page, 6);
    await expect(chessGame.waysBackOneMove(page)).toHaveCount(1);
    await expect(chessGame.waysToPlayItThrough(page)).toHaveCount(1);
    await expect(chessGame.everyStepUnderTheBoard(page)).toHaveCount(5);
    await chessGame.square(page, 'a6').focus();

    await tabKey.press(page);
    await expect(chessGame.stepUnderTheBoard(page, 'To the start of the game')).toBeFocused();
    for (let step = 1; step < 5; step++) await tabKey.press(page);
    await expect(chessGame.stepUnderTheBoard(page, 'Play it through from here')).toBeFocused();
    await tabKey.press(page);

    await expect(chessGame.menuOnTheMovesCard(page)).toBeFocused();
  });
});

test.describe('a finished game of chess on a tablet held upright', () => {
  test.beforeEach(async ({page}) => page.setViewportSize(devices.iPadUpright.viewport));

  test('players find the steps under the board, and only there', async ({page}) => {
    await finishedChessGame.opens(page, 6);

    await expect(chessGame.stepsUnderTheBoard(page)).toBeVisible();
    await expect(chessGame.waysBackOneMove(page)).toHaveCount(1);
  });

  test('players hide the steps with the details, and show them again', async ({page}) => {
    await finishedChessGame.opens(page, 6);
    const back = chessGame.stepUnderTheBoard(page, 'Back one move');
    await expect(back).toBeVisible();

    await chessGame.hidesTheDetails(page);
    await expect(back).toBeHidden();
    await chessGame.showsTheDetails(page);

    await expect(back).toBeVisible();
  });
});

test('players who hide the details and turn to an upright phone still have the steps', async ({page}) => {
  await finishedChessGame.opens(page, 6);
  await chessGame.hidesTheDetails(page);
  await expect(chessGame.movesCard(page)).toBeHidden();

  await page.setViewportSize(devices.iPhone.viewport);

  await expect(chessGame.stepsUnderTheBoard(page)).toBeVisible();
});
