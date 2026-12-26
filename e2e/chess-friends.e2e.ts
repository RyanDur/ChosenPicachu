import {expect} from '@playwright/test';
import {test} from './__test_support/journey';
import {
  chessDashboard, chessGame, friendsTab, playerSeat, standInFriends, standInGames, standInLichess
} from './__test_support';

test.beforeEach(({context}) => standInLichess.answersFor(context, 'Ryan_D'));

test('a signed-in player sees who they follow, who is around, and when they last played', async ({page, context}) => {
  await standInFriends.follows(context, standInFriends.manyOf(23));
  await chessDashboard.opens(page);
  await playerSeat.signsIn(page);

  await friendsTab.tab(page, 'Friends').click();

  await expect(friendsTab.says(page, 'Showing 1 to 8 of 23.')).toBeVisible();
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

  await expect(friendsTab.says(page, 'Showing 9 to 9 of 9.')).toBeVisible();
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

const strangers = [{name: 'iris_moreau', rapid: 1552}, {name: 'irisviel', rapid: 1310}];

test('a player finds someone on Lichess and follows them by keyboard', async ({page, context}) => {
  await standInFriends.follows(context, standInFriends.manyOf(23));
  await standInFriends.canFind(context, strangers);
  await friendsTab.opensSignedIn(page);

  await friendsTab.field(page).pressSequentially('iris');
  await expect(friendsTab.says(page, '2 players on Lichess that you do not follow yet.')).toBeVisible();
  await expect(friendsTab.row(page, 'iris_moreau')).toContainText('1552');
  await friendsTab.follow(page, 'iris_moreau').press('Enter');

  await expect(friendsTab.says(page, 'You now follow iris_moreau.')).toBeVisible();
  await expect(friendsTab.firstName(page)).toHaveText('iris_moreau');
  await expect(friendsTab.field(page)).toBeFocused();
  await expect(friendsTab.field(page)).toHaveValue('');
  await expect(page).toHaveURL(/\/games\/\?games-tab=friends$/);
});

test('a player edits the middle of a search and keeps their place in it', async ({page, context}) => {
  await standInFriends.follows(context, standInFriends.manyOf(23));
  await standInFriends.canFind(context, strangers);
  await friendsTab.opensSignedIn(page);
  await friendsTab.field(page).pressSequentially('imori');
  await friendsTab.field(page).press('ArrowLeft');
  await friendsTab.field(page).press('ArrowLeft');
  await friendsTab.field(page).press('ArrowLeft');
  await friendsTab.field(page).press('ArrowLeft');

  await friendsTab.field(page).pressSequentially('ris_');

  await expect(friendsTab.field(page)).toHaveValue('iris_mori');
  await expect(friendsTab.says(page, 'Showing 1 to 3 of 3 in your list that match.')).toBeVisible();
});

test('a player goes from a friend to a new game with them filled in', async ({page, context}) => {
  await standInFriends.follows(context, standInFriends.manyOf(3));
  await friendsTab.opensSignedIn(page);

  await friendsTab.challenge(page, 'iris_mori').press('Enter');

  await expect(chessDashboard.playHeading(page)).toBeFocused();
  await expect(chessDashboard.challengeButton(page)).toBeVisible();
  await expect(chessDashboard.friend(page)).toHaveValue('iris_mori');
});

test('a player sends a challenge by Enter in the friend’s field', {tag: [
  '@phone', '@phoneSideways', '@shortPhoneSideways', '@iPhone', '@iPadSplitView', '@iPadUpright', '@iPadSideways',
  '@iPadUprightWindow', '@iPadSidewaysWindow', '@desktop', '@shortDesktopWindow', '@iPad13Upright', '@iPad11Upright',
  '@splitViewWide', '@justPastAPhone'
]}, async ({page, context}) => {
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

test('a player types a friend’s name and sends the challenge by Enter at once', {tag: [
  '@phone', '@phoneSideways', '@shortPhoneSideways', '@iPhone', '@iPadSplitView', '@iPadUpright', '@iPadSideways',
  '@iPadUprightWindow', '@iPadSidewaysWindow', '@desktop', '@shortDesktopWindow', '@iPad13Upright', '@iPad11Upright',
  '@splitViewWide', '@justPastAPhone'
]}, async ({page, context, browserName}) => {
  await standInFriends.follows(context, standInFriends.manyOf(3));
  await standInGames.opensFor(context, {opponent: 'person'});
  await standInGames.acceptsAChallenge(context);
  await chessDashboard.opens(page);
  await playerSeat.signsIn(page);
  await expect(chessDashboard.friend(page)).toBeEditable();
  await chessDashboard.typesAFriend(page, 'iris_mori');

  await chessDashboard.sendsTheTypedName(page, browserName);

  await expect(chessDashboard.saidOfTheChallenge(page)).toContainText('Sent to iris_mori.');
});

test('a player whose friend accepts goes on to the game with them', async ({page, context}) => {
  await standInFriends.follows(context, standInFriends.manyOf(3));
  await standInGames.opensFor(context, {opponent: 'person'});
  await standInGames.acceptsAChallenge(context);
  await friendsTab.opensSignedIn(page);
  await friendsTab.challenge(page, 'iris_mori').click();
  await chessDashboard.challenges(page);
  await expect(chessDashboard.saidOfTheChallenge(page)).toContainText('Sent to iris_mori. They accepted.');

  await chessDashboard.goesToTheGame(page);

  await expect(chessGame.saysOnTheMovesCard(page, 'Your move. You play white.')).toBeVisible();
});
