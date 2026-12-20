import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {chessDashboard, friendsTab, playerSeat, standInFriends, standInGames, standInLichess} from './__test_support';

test.beforeEach(({context}) => standInLichess.answersFor(context, 'Ryan_D'));

test('a signed-in player sees who they follow, who is around, and when they last played', async ({page, context}) => {
  await standInFriends.follows(context, standInFriends.manyOf(23));
  await chessDashboard.opens(page);
  await playerSeat.signsIn(page);

  await friendsTab.tab(page, 'Friends').click();

  await expect(page.getByText('Showing 1 to 8 of 23.')).toBeVisible();
  await expect(friendsTab.row(page, 'marco_egret')).toContainText('playing');
  await expect(friendsTab.row(page, 'iris_mori')).toContainText('online');
  await expect(friendsTab.row(page, 'quinn_young')).toContainText('offline');
  await expect(friendsTab.row(page, 'iris_mori')).toContainText('yesterday');
  await expect(friendsTab.row(page, 'chidi_okoro')).toContainText('never with you');
});

test('a page opened on who a player follows asks Lichess for none of their games', async ({page, context}) => {
  await standInFriends.follows(context, standInFriends.manyOf(3));
  await friendsTab.opensSignedIn(page);
  await expect(friendsTab.row(page, 'marco_egret')).toBeVisible();
  const asked = standInGames.askedFrom(page);

  await page.reload();

  await expect(friendsTab.row(page, 'marco_egret')).toContainText('today');
  expect(asked).toEqual([]);
});

test('a player turning pages by keyboard keeps their place on the last one', async ({page, context}) => {
  await standInFriends.follows(context, standInFriends.manyOf(9));
  await friendsTab.opensSignedIn(page);

  await friendsTab.turn(page, 'Next').press('Enter');

  await expect(page.getByText('Showing 9 to 9 of 9.')).toBeVisible();
  await expect(friendsTab.turn(page, 'Next')).toHaveAttribute('aria-disabled', 'true');
  await expect(friendsTab.turn(page, 'Next')).toBeFocused();
});

test('a player approves reading who they follow, and is back at the list', async ({page, context}) => {
  await standInFriends.mayNotBeRead(context);
  await friendsTab.opensSignedIn(page);
  await friendsTab.approval(page).click();
  await standInFriends.follows(context, standInFriends.manyOf(3));

  await standInLichess.saysYes(page);

  await expect(friendsTab.row(page, 'marco_egret')).toBeVisible();
  await expect(page).toHaveURL(/\/games\/\?games-tab=friends$/);
});

test('a player who does not approve is still signed in', async ({page, context}) => {
  await standInFriends.mayNotBeRead(context);
  await friendsTab.opensSignedIn(page);
  await friendsTab.approval(page).click();

  await standInLichess.saysNo(page);

  await expect(friendsTab.approval(page)).toBeVisible();
  await expect(playerSeat.account(page)).toBeVisible();
});
