import {expect, Page} from '@playwright/test';
import {test} from './__test_support/journey';
import {
  chessDashboard, chessGame, playerSeat, standInChallenges, standInGames, standInLichess, waitingForYou
} from './__test_support';

const opensSignedIn = async (page: Page): Promise<void> => {
  await chessDashboard.opens(page);
  await playerSeat.signsIn(page, {keep: true});
};

test.beforeEach(({context}) => standInLichess.answersFor(context, 'Ryan_D'));

test('a challenged player sees who challenges them and to what, and the Games tab counts it', {tag: ['@chromium', '@firefox', '@webkit', '@serverRendered']},
  async ({page, context}) => {
    await standInChallenges.waitsFor(context);

    await opensSignedIn(page);

    await expect(waitingForYou.challengeFrom(page, 'iris_mori')).toBeVisible();
    await expect(waitingForYou.proposed(page))
      .toHaveText(['online', 'you play black', '10 minutes each, plus 5 seconds a move']);
    await expect(chessDashboard.gamesTab(page, 'Games, 1 challenge waiting')).toBeVisible();
  });

test('a player who accepts is in the game, with the color they were offered', {tag: ['@chromium', '@firefox', '@webkit', '@serverRendered']}, async ({page, context}) => {
  await standInChallenges.waitsFor(context);
  await standInGames.opensFor(context, {side: 'black', opponent: 'person'});
  await opensSignedIn(page);

  await waitingForYou.accept(page).click();

  await expect(chessGame.saysOnTheMovesCard(page, /You play black\.$/)).toBeVisible();
  await expect(page).toHaveURL(/games-board=Xe0KZgVJ/);
});

test('a player who declines with a reason is told what was said, and keeps their place', async ({page, context}) => {
  const {declinedWith} = await standInChallenges.waitsFor(context);
  await opensSignedIn(page);

  await waitingForYou.declinesByKeyboard(page, 'That clock is too fast for me');

  await expect(chessDashboard.says(page,
    'You declined iris_mori’s challenge, and they were told the clock is too fast for you.')).toBeVisible();
  await expect(waitingForYou.region(page)).toBeHidden();
  await expect(chessDashboard.playHeading(page)).toBeFocused();
  expect(declinedWith).toEqual(['reason=tooFast']);
});

test('a second tab says challenges arrive in the first, and hears them once it closes', async ({page, context}) => {
  await standInChallenges.waitsFor(context);
  await opensSignedIn(page);
  await expect(waitingForYou.region(page)).toBeVisible();
  const other = await context.newPage();
  await chessDashboard.opens(other);
  await expect(chessDashboard.says(other, 'Challenges arrive in the other tab where this site is open.')).toBeVisible();

  await page.close();

  await expect(waitingForYou.region(other)).toBeVisible();
  await expect(chessDashboard.says(other, 'Challenges arrive in the other tab where this site is open.')).toBeHidden();
});
