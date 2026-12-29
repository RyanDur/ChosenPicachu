import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {
  chessDashboard, friendsTab, standInFriends, standInGames, standInLichess
} from './__test_support';

test.beforeEach(({context}) => standInLichess.answersFor(context, 'Ryan_D'));

test('a player turning pages by keyboard keeps their place on the last one', async ({page, context}) => {
  await standInFriends.follows(context, standInFriends.manyOf(9));
  await friendsTab.opensSignedIn(page);

  await friendsTab.turn(page, 'Next').press('Enter');

  await expect(friendsTab.says(page, 'Showing 9 to 9 of 9.')).toBeVisible();
  await expect(friendsTab.turn(page, 'Next')).toHaveAttribute('aria-disabled', 'true');
  await expect(friendsTab.turn(page, 'Next')).toBeFocused();
});

test('a player sends a challenge by Enter in the friend’s field', {tag: ['@iPhone', '@desktop']}, async ({page, context}) => {
  await standInFriends.follows(context, standInFriends.manyOf(3));
  await standInGames.opensFor(context, {opponent: 'person'});
  await standInGames.acceptsAChallenge(context);
  await friendsTab.opensSignedIn(page);
  await friendsTab.challenge(page, 'iris_mori').click();
  await expect(chessDashboard.playHeading(page)).toBeFocused();
  await expect(chessDashboard.challengeButton(page)).toBeVisible();

  await chessDashboard.friend(page).press('Enter');

  await expect(chessDashboard.saidOfTheChallenge(page)).toContainText('Sent to iris_mori.');
});
