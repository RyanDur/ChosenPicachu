import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {chessDashboard, chessGame, siteFrame} from './__test_support';

test('two players play a game of chess on one screen, leave it, and come back to finish it and look through it', {tag: ['@iPhone', '@desktop', '@firefox', '@webkit', '@serverRendered']}, async ({page}) => {
  const site = siteFrame(page);
  await page.goto('');
  await site.hydrated();

  await test.step('choose Games from the site’s pages', async () => {
    await site.bringsUpThePages();
    await site.railLink('Games').click();

    await expect(page).toHaveURL(/\/games\//);
    await expect(site.title).toHaveText('Games');
  });

  await test.step('give each other ten minutes, and start as soon as it is typed', async () => {
    await chessDashboard.opensTheClockSetting(page);
    await chessDashboard.startingTime(page).fill('10');
    await chessDashboard.closesTheClock(page);
    await chessDashboard.startsAGame(page);

    await expect(chessGame.clock(page, 'White’s clock')).toHaveText('10:00');
    await expect(chessGame.clock(page, 'Black’s clock')).toHaveText('10:00');
  });

  await test.step('White opens, and it is Black’s turn', async () => {
    await chessGame.whiteOpens(page);

    await expect(chessGame.saysInTheGame(page, /^Black to move$/)).toBeVisible();
  });

  await test.step('go Back to their one game among the boards, with the time still set, and Forward into it', async () => {
    await page.goBack();
    await expect(chessDashboard.clockSetTo(page, '10 minutes each. Change it.')).toBeVisible();
    await expect(chessDashboard.keptGames(page)).toHaveCount(1);
    await expect(chessDashboard.keptGames(page)).toContainText(['10 minutes each']);
    await expect(chessDashboard.keptGames(page)).toContainText(['1 move played.']);
    await expect(chessDashboard.keptGames(page)).toContainText(['Black to move']);
    await page.goForward();

    await expect(chessGame.piece(page, 'e4, white pawn')).toBeVisible();
  });

  await test.step('leave for the dashboard from the Game menu', async () => {
    await chessGame.returnsToTheDashboard(page);

    await expect(chessDashboard.playHeading(page)).toBeFocused();
    await expect(chessDashboard.keptGames(page)).toHaveCount(1);
  });

  await test.step('go on with it for three more moves, and White resigns', async () => {
    await chessDashboard.goesOnWithTheKeptGame(page);
    await expect(chessGame.piece(page, 'e4, white pawn')).toBeVisible();
    await chessGame.blackAnswers(page);
    await chessGame.presses(page, 'g1', 'f3', 'b8', 'c6');
    await expect(chessGame.piece(page, 'c6, black knight')).toBeVisible();
    await chessGame.whiteResigns(page);

    await expect(chessGame.saysOnTheMovesCard(page, 'White resigned. Black wins.')).toBeVisible();
  });

  await test.step('go back one move', async () => {
    await chessGame.waysBackOneMove(page).click();

    await expect(chessGame.moveShown(page)).toHaveText('Moves 3 of 4');
    await expect(chessGame.piece(page, 'b8, black knight')).toBeVisible();
    await expect(page).toHaveURL(/games-move=3(&|#|$)/);
  });

  await test.step('press Black’s first move in the list, and find it again after a reload', async () => {
    await chessGame.moveListedAt(page, 2).click();
    await expect(page).toHaveURL(/games-move=2(&|#|$)/);
    await page.reload();
    await site.hydrated();

    await expect(chessGame.moveShown(page)).toHaveText('Moves 2 of 4');
    await expect(chessGame.moveListedAt(page, 2)).toHaveAttribute('aria-current', 'step');
  });

  await test.step('play it through from there to the end', async () => {
    await chessGame.waysToPlayItThrough(page).click();

    await expect(chessGame.moveShown(page)).toHaveText('Moves 4 of 4');
    await expect(chessGame.piece(page, 'c6, black knight')).toBeVisible();
  });

  await test.step('return to the dashboard, which says how it ended', async () => {
    await chessGame.returnsToTheDashboard(page);

    await expect(chessDashboard.keptGames(page)).toContainText(['White resigned. Black wins.']);
  });
});
