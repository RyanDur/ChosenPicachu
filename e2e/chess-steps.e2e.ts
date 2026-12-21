import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {chessGame, devices, finishedChessGame, pressTab} from './__test_support';

test.describe('a finished game of chess on a phone held upright', () => {
  test.beforeEach(async ({page}) => page.setViewportSize(devices.iPhone.viewport));

  test('players find one set of steps and one play button, in the group under the board', async ({page}) => {
    await finishedChessGame.opens(page, 6);

    await expect(chessGame.backButtons(page)).toHaveCount(1);
    await expect(chessGame.playButtons(page)).toHaveCount(1);
    await expect(chessGame.everyStepUnderTheBoard(page)).toHaveCount(5);
  });

  test('a player goes by Tab from the board to the steps', async ({page}) => {
    await finishedChessGame.opens(page, 6);
    await chessGame.square(page, 'a6').focus();

    await pressTab(page);

    await expect(chessGame.stepUnderTheBoard(page, 'To the start of the game')).toBeFocused();
  });

  test('a player goes by Tab from the last arrow to play', async ({page}) => {
    await finishedChessGame.opens(page, 6);
    await chessGame.stepUnderTheBoard(page, 'To the end of the game').focus();

    await pressTab(page);

    await expect(chessGame.stepUnderTheBoard(page, 'Play it through from here')).toBeFocused();
  });

  test('a player goes by Tab from play to the Moves card', async ({page}) => {
    await finishedChessGame.opens(page, 6);
    await chessGame.stepUnderTheBoard(page, 'Play it through from here').focus();

    await pressTab(page);

    await expect(chessGame.menuOnTheMovesCard(page)).toBeFocused();
  });

  test('players watch the moves play from under the board, and the focus stays on the button', async ({page}) => {
    await finishedChessGame.opens(page, 9);

    await chessGame.stepUnderTheBoard(page, 'Play it through from here').press('Enter');

    await expect(chessGame.stepUnderTheBoard(page, 'Stop')).toBeFocused();
    await expect(chessGame.stepUnderTheBoard(page, 'Play it through from the start')).toBeFocused();
  });
});

test.describe('a finished game of chess on a tablet held upright', () => {
  test.beforeEach(async ({page}) => page.setViewportSize(devices.iPadUpright.viewport));

  test('players find the steps under the board, and only there', async ({page}) => {
    await finishedChessGame.opens(page, 6);

    await expect(chessGame.stepsUnderTheBoard(page)).toBeVisible();
    await expect(chessGame.backButtons(page)).toHaveCount(1);
  });

  test('players hide the steps with the details, and show them again', async ({page}) => {
    await finishedChessGame.opens(page, 6);
    const back = chessGame.stepUnderTheBoard(page, 'Back one move');
    await expect(back).toBeVisible();

    await chessGame.hideDetailsButton(page).click();
    await expect(back).toBeHidden();
    await chessGame.showDetailsButton(page).click();

    await expect(back).toBeVisible();
  });
});

test('players who hide the details and turn to an upright phone still have the steps', async ({page}) => {
  await finishedChessGame.opens(page, 6);
  await chessGame.hideDetailsButton(page).click();
  await expect(chessGame.movesCard(page)).toBeHidden();

  await page.setViewportSize(devices.iPhone.viewport);

  await expect(chessGame.stepsUnderTheBoard(page)).toBeVisible();
});
