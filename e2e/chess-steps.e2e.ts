import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {chessGame, devices, finishedChessGame, pressTab} from './__test_support';

test.describe('a finished game of chess on a phone held upright', () => {
  test.beforeEach(async ({page}) => page.setViewportSize(devices.iPhone.viewport));

  test('players find one set of steps and one play button, in the group under the board', async ({page}) => {
    await finishedChessGame.opens(page, 6);

    await expect(page.getByRole('button', {name: 'Back one move', exact: true})).toHaveCount(1);
    await expect(page.getByRole('button', {name: /^Play it through/})).toHaveCount(1);
    await expect(chessGame.stepsUnderTheBoard(page).getByRole('button')).toHaveCount(5);
  });

  test('a player goes by Tab from the board to the steps', async ({page}) => {
    await finishedChessGame.opens(page, 6);
    await chessGame.square(page, 'a6').focus();

    await pressTab(page);

    await expect(chessGame.stepsUnderTheBoard(page).getByRole('button', {name: 'To the start of the game'})).toBeFocused();
  });

  test('a player goes by Tab from the last arrow to play', async ({page}) => {
    await finishedChessGame.opens(page, 6);
    const steps = chessGame.stepsUnderTheBoard(page);
    await steps.getByRole('button', {name: 'To the end of the game'}).focus();

    await pressTab(page);

    await expect(steps.getByRole('button', {name: 'Play it through from here'})).toBeFocused();
  });

  test('a player goes by Tab from play to the Moves card', async ({page}) => {
    await finishedChessGame.opens(page, 6);
    await chessGame.stepsUnderTheBoard(page).getByRole('button', {name: 'Play it through from here'}).focus();

    await pressTab(page);

    await expect(chessGame.movesCard(page).getByRole('button', {name: 'Game', exact: true})).toBeFocused();
  });

  test('players watch the moves play from under the board, and the focus stays on the button', async ({page}) => {
    await finishedChessGame.opens(page, 9);
    const steps = chessGame.stepsUnderTheBoard(page);

    await steps.getByRole('button', {name: 'Play it through from here'}).press('Enter');

    await expect(steps.getByRole('button', {name: 'Stop'})).toBeFocused();
    await expect(steps.getByRole('button', {name: 'Play it through from the start'})).toBeFocused();
  });
});

test.describe('a finished game of chess on a tablet held upright', () => {
  test.beforeEach(async ({page}) => page.setViewportSize(devices.iPadUpright.viewport));

  test('players find the steps under the board, and only there', async ({page}) => {
    await finishedChessGame.opens(page, 6);

    await expect(chessGame.stepsUnderTheBoard(page)).toBeVisible();
    await expect(page.getByRole('button', {name: 'Back one move', exact: true})).toHaveCount(1);
  });

  test('players hide the steps with the details, and show them again', async ({page}) => {
    await finishedChessGame.opens(page, 6);
    const back = chessGame.stepsUnderTheBoard(page).getByRole('button', {name: 'Back one move'});
    await expect(back).toBeVisible();

    await page.getByRole('button', {name: 'Hide details'}).click();
    await expect(back).toBeHidden();
    await page.getByRole('button', {name: 'Show details'}).click();

    await expect(back).toBeVisible();
  });
});

test('players who hide the details and turn to an upright phone still have the steps', async ({page}) => {
  await finishedChessGame.opens(page, 6);
  await page.getByRole('button', {name: 'Hide details'}).click();
  await expect(chessGame.movesCard(page)).toBeHidden();

  await page.setViewportSize(devices.iPhone.viewport);

  await expect(chessGame.stepsUnderTheBoard(page)).toBeVisible();
});
