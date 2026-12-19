import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {chessGame, devices, finishedChessGame, pressTab} from './__test_support';

const stepNames = ['To the start of the game', 'Back one move', 'Forward one move', 'To the end of the game'];

for (const {held, viewport} of [
  {held: 'a phone held upright', viewport: devices.iPhone.viewport},
  {held: 'a tablet held upright', viewport: devices.iPadUpright.viewport}
]) {
  test.describe(`a finished game of chess on ${held}`, () => {
    test.beforeEach(async ({page}) => page.setViewportSize(viewport));

    test('players find one set of steps and one play button, in the group under the board', async ({page}) => {
      await finishedChessGame.opens(page, 6);

      await expect(page.getByRole('button', {name: 'Back one move', exact: true})).toHaveCount(1);
      await expect(page.getByRole('button', {name: /^Play it through/})).toHaveCount(1);
      await expect(chessGame.stepsUnderTheBoard(page).getByRole('button')).toHaveCount(5);
    });

    test('a player goes by Tab from the board to the steps, to play, and then to the Moves card', async ({page}) => {
      await finishedChessGame.opens(page, 6);
      const steps = chessGame.stepsUnderTheBoard(page);
      await chessGame.square(page, 'a6').focus();

      for (const name of [...stepNames, 'Play it through from here']) {
        await pressTab(page);
        await expect(steps.getByRole('button', {name, exact: true})).toBeFocused();
      }
      await pressTab(page);

      await expect(chessGame.movesCard(page).getByRole('button', {name: 'Game', exact: true})).toBeFocused();
    });

    test('the list follows a step pressed under the board', async ({page}) => {
      await finishedChessGame.opensALongOne(page);
      const first = chessGame.movesCard(page).getByRole('button', {name: /^Go to move 1,/});
      const list = page.getByRole('region', {name: 'Moves so far', exact: true});
      await list.scrollIntoViewIfNeeded();
      await expect(first).not.toBeInViewport();

      await chessGame.stepsUnderTheBoard(page).getByRole('button', {name: 'To the start of the game'}).click();
      await list.scrollIntoViewIfNeeded();

      await expect(first).toBeInViewport();
    });

    test('players watch the moves play from under the board, and the focus stays on the button', async ({page}) => {
      await finishedChessGame.opens(page, 9);
      const steps = chessGame.stepsUnderTheBoard(page);

      await steps.getByRole('button', {name: 'Play it through from here'}).press('Enter');

      await expect(steps.getByRole('button', {name: 'Stop'})).toBeFocused();
      await expect(steps.getByRole('button', {name: 'Play it through from the start'})).toBeFocused();
    });
  });
}

test('players on a tablet held upright hide the steps with the details, and show them again', async ({page}) => {
  await page.setViewportSize(devices.iPadUpright.viewport);
  await finishedChessGame.opens(page, 6);
  const back = chessGame.stepsUnderTheBoard(page).getByRole('button', {name: 'Back one move'});
  await expect(back).toBeVisible();

  await page.getByRole('button', {name: 'Hide details'}).click();
  await expect(back).toBeHidden();
  await page.getByRole('button', {name: 'Show details'}).click();

  await expect(back).toBeVisible();
});

test('players who hide the details and turn to an upright phone still have the steps', async ({page}) => {
  await finishedChessGame.opens(page, 6);
  await page.getByRole('button', {name: 'Hide details'}).click();
  await expect(chessGame.movesCard(page)).toBeHidden();

  await page.setViewportSize(devices.iPhone.viewport);

  await expect(chessGame.stepsUnderTheBoard(page)).toBeVisible();
});
