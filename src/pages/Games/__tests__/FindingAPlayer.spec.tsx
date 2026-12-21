import {waitFor} from '@testing-library/react';
import {Paths} from '@navigation';
import {environment} from '@transport';
import {appAddress} from '@__test_support/address';
import {FreshBrowser} from '@__test_support/freshBrowser';
import {heldClock} from '@__test_support/heldClock';
import {friendsTab} from '../Chess/__test_support/friendsTab';
import {followedPlayers} from '../Chess/lichess/__test_support/followedPlayers';
import {lichessSearch} from '../Chess/lichess/__test_support/lichessSearch';
import {listedGames} from '../Chess/lichess/__test_support/listedGames';
import {signIn} from '../Chess/lichess/__test_support/signIn';

const twoPermissions = ['board:play', 'follow:read'];

const all = [...twoPermissions, 'follow:write'];

const longerThanTypingSettles = 400;

const browserOf = (permissions: readonly string[]): FreshBrowser => {
  const browser = signIn.siteBrowser();
  signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_madeUp', permissions);
  return browser;
};

const opensAs = (permissions: readonly string[], at = friendsTab.address) =>
  signIn.gamesAt(at, signIn.asItIs, browserOf(permissions));

const comesFromHome = (at: string) => signIn.gamesAfter(Paths.home, at, browserOf(all));

const searchedFor = (words: string): string => `${friendsTab.address}&games-friends-search=${words}`;

afterEach(() => vi.useRealTimers());

beforeEach(() => {
  lichessSearch.finds({});
  listedGames.areAt(environment.lichessDomain, {});
  followedPlayers.areAround({});
  followedPlayers.areAt([
    followedPlayers.someone('marco_egret', 1611), followedPlayers.someone('Iris_Mori', 1498),
    followedPlayers.someone('sol_iris', 1700)
  ]);
});

describe('searching the players someone follows', () => {
  test('should keep those with the letters anywhere in their name', async () => {
    opensAs(all);

    await friendsTab.searchesFor('iri');

    expect(await friendsTab.names()).toEqual(['Iris_Mori', 'sol_iris']);
    expect(await signIn.says('Showing 1 to 2 of 2 in your list that match.')).toBeVisible();
  });

  test('should say so when nobody on Lichess has a name of those three letters', async () => {
    opensAs(all);

    await friendsTab.searchesFor('zed');

    expect(await signIn.says(
      'Nobody on Lichess is named “zed”. Type 4 letters or more to search by how a name starts.'
    )).toBeVisible();
  });

  test('should find a player whose whole name is two letters', async () => {
    lichessSearch.finds({ab: 1500});
    opensAs(all);

    await friendsTab.searchesFor('ab');

    expect(await friendsTab.followButton('ab')).toBeVisible();
  });

  test('should find nobody when the account with that name is closed', async () => {
    lichessSearch.hasClosed('ab');
    opensAs(all);

    await friendsTab.searchesFor('ab');

    expect(await signIn.says(
      'Nobody on Lichess is named “ab”. Type 4 letters or more to search by how a name starts.'
    )).toBeVisible();
  });

  test('should ask for four letters after one', async () => {
    opensAs(all);

    await friendsTab.searchesFor('z');

    expect(await signIn.says('Nobody in your list matches. Type 4 letters or more to search all of Lichess.'))
      .toBeVisible();
  });

  test('should show the list alone, with no word of Lichess, for a search Lichess cannot be asked for', async () => {
    opensAs(all);

    await friendsTab.searchesFor('_iris');

    await waitFor(() => expect(appAddress.shown()).toBe(searchedFor('_iris')));
    expect(await signIn.says('Showing your list.')).toBeVisible();
    expect(await friendsTab.names()).toEqual(['sol_iris']);
  });

  test('should ask Lichess only for a search it can be asked for', async () => {
    const asked = lichessSearch.finds({iris_moreau: 1552});
    opensAs(all);
    await friendsTab.searchesFor('_iris');
    await waitFor(() => expect(appAddress.shown()).toBe(searchedFor('_iris')));

    await friendsTab.searchesFor('iris');

    expect(await friendsTab.followButton('iris_moreau')).toBeVisible();
    expect(asked).toEqual(['iris']);
  });

  test('should say nobody matches, with no word of Lichess, for a search Lichess cannot be asked for', async () => {
    opensAs(all);

    await friendsTab.searchesFor('iris m');

    await waitFor(() => expect(appAddress.shown()).toBe(searchedFor('iris+m')));
    expect(await signIn.says('Nobody in your list matches.')).toBeVisible();
  });

  test('should be in the address, from the first page', async () => {
    followedPlayers.areAt(followedPlayers.manyOf(20));
    opensAs(all, `${friendsTab.address}&games-friends-page=2`);

    await friendsTab.searchesFor('fri');

    await waitFor(() => expect(appAddress.shown()).toBe(searchedFor('fri')));
    expect(await signIn.says('Showing 1 to 8 of 20 in your list that match.')).toBeVisible();
  });

  test('should stay out of the address while the player is still typing', async () => {
    lichessSearch.finds({});
    opensAs(all);

    await friendsTab.searchesFor('iris');

    expect(appAddress.shown()).toBe(friendsTab.address);
    await waitFor(() => expect(appAddress.shown()).toBe(searchedFor('iris')));
  });

  test('should be in the address as soon as the player leaves the field', async () => {
    lichessSearch.finds({});
    opensAs(all);
    await friendsTab.searchesFor('iris');

    await friendsTab.leavesTheSearch();

    expect(appAddress.shown()).toBe(searchedFor('iris'));
  });

  test('should be emptied when the Friends tab drops it from the address', async () => {
    lichessSearch.finds({});
    opensAs(all);
    await friendsTab.searchesFor('iris');
    await waitFor(() => expect(appAddress.shown()).toBe(searchedFor('iris')));

    await friendsTab.opens('Friends');

    expect(appAddress.shown()).toBe(friendsTab.address);
    expect(await friendsTab.field()).toHaveValue('');
  });

  test('should keep a space typed before a pause', async () => {
    lichessSearch.finds({});
    opensAs(all);
    await friendsTab.searchesFor('iris ');
    await waitFor(() => expect(appAddress.shown()).toBe(searchedFor('iris')));

    await friendsTab.keepsTyping('m');

    expect(await friendsTab.field()).toHaveValue('iris m');
  });

  test('should keep the caret where the player edits, across the write', async () => {
    lichessSearch.finds({});
    opensAs(all);
    await friendsTab.searchesFor('imori');
    await waitFor(() => expect(appAddress.shown()).toBe(searchedFor('imori')));
    await friendsTab.typesAt(1, 'r');
    await waitFor(() => expect(appAddress.shown()).toBe(searchedFor('irmori')));

    await friendsTab.typesWhereTheCaretIs('x');

    expect(await friendsTab.field()).toHaveValue('irxmori');
  });

  test('should leave the search Back reaches inside the pause as it was', async () => {
    heldClock.hold();
    lichessSearch.finds({});
    followedPlayers.areAt(followedPlayers.manyOf(20));
    comesFromHome(searchedFor('fri'));
    await friendsTab.list();
    await friendsTab.turnsTo('Next');
    await friendsTab.keepsTyping('e');

    await friendsTab.goesBackWhileTyping();
    await waitFor(() => expect(appAddress.shown()).toBe(searchedFor('fri')));
    await heldClock.moves(longerThanTypingSettles);

    expect(appAddress.shown()).toBe(searchedFor('fri'));
    expect(await friendsTab.field()).toHaveValue('fri');
  });

  test('should turn the pages of the search shown, before it reaches the address', async () => {
    lichessSearch.finds({});
    followedPlayers.areAt(followedPlayers.manyOf(20));
    opensAs(all, `${friendsTab.address}&games-friends-page=3`);
    await friendsTab.list();

    await friendsTab.keepsTyping('fri');
    await friendsTab.turnsTo('Page 2');

    expect(await signIn.says('Showing 9 to 16 of 20 in your list that match.')).toBeVisible();
    expect(await friendsTab.field()).toHaveValue('fri');
  });

  test('should stay on as the pages turn', async () => {
    followedPlayers.areAt(followedPlayers.manyOf(20));
    opensAs(all, searchedFor('fri'));
    await friendsTab.list();

    await friendsTab.turnsTo('Next');

    expect(await signIn.says('Showing 9 to 16 of 20 in your list that match.')).toBeVisible();
    expect(await friendsTab.field()).toHaveValue('fri');
  });

  test('should be one step for Back, however many letters were typed', async () => {
    comesFromHome(Paths.games);
    await friendsTab.opens('Friends');
    await friendsTab.searchesFor('iri');

    await appAddress.back();

    expect(appAddress.shown()).toBe(Paths.games);
  });

  test('should show the search the player goes back to', async () => {
    lichessSearch.finds({});
    followedPlayers.areAt(followedPlayers.manyOf(20));
    comesFromHome(searchedFor('fri'));
    await friendsTab.list();
    await friendsTab.turnsTo('Next');
    await friendsTab.searchesFor('friend_1');

    await appAddress.back();

    await waitFor(async () => expect(await friendsTab.field()).toHaveValue('fri'));
  });

  test('should be there for someone who follows nobody', async () => {
    followedPlayers.areAt([]);

    opensAs(all);

    expect(await friendsTab.field()).toBeVisible();
  });
});

describe('searching Lichess', () => {
  const listIsMissing =
    'Lichess is busy, so the players you follow are missing here. Reload the page in a minute to ask again.';

  test('should show the players not yet followed, apart from the list', async () => {
    followedPlayers.areAround({iris_moreau: 'playing'});
    lichessSearch.finds({Iris_Mori: 1498, iris_moreau: 1552, irisviel: 1310});
    opensAs(all);

    await friendsTab.searchesFor('iris');

    expect(await friendsTab.followButton('iris_moreau')).toBeVisible();
    expect(await friendsTab.names()).toEqual(
      ['Iris_Mori', 'sol_iris', 'On Lichess, not in your list', 'iris_moreau', 'irisviel']
    );
    expect(await signIn.says('2 players on Lichess that you do not follow yet.')).toBeVisible();
    expect(await friendsTab.rapid('iris_moreau')).toBe('1552');
    await waitFor(async () => expect(await friendsTab.now('iris_moreau')).toBe('playing'));
    expect(await friendsTab.lastPlayed('iris_moreau')).toBe('not known');
  });

  test('should wait for the player to stop typing', async () => {
    const asked = lichessSearch.finds({iris_moreau: 1552});
    opensAs(all);

    await friendsTab.searchesFor('iris_m');

    await friendsTab.followButton('iris_moreau');
    expect(asked).toEqual(['iris_m']);
  });

  test('should say only what the list shows while the player is still typing', async () => {
    lichessSearch.finds({iris_moreau: 1552});
    opensAs(all);

    await friendsTab.searchesFor('iris');

    expect(signIn.saysIfAny('Searching Lichess.')).toBeNull();
    expect(await signIn.says('Showing your list.')).toBeVisible();
  });

  test('should say when it is under way', async () => {
    lichessSearch.finds({iris_moreau: 1552});
    opensAs(all);

    await friendsTab.searchesFor('iris');

    expect(await signIn.says('Searching Lichess.')).toBeVisible();
    expect(await signIn.says('1 player on Lichess that you do not follow yet.')).toBeVisible();
  });

  test('should say nothing of the search while the list is missing', async () => {
    followedPlayers.areRefused(429);
    lichessSearch.finds({iris_moreau: 1552});

    opensAs(all, searchedFor('iris'));

    expect(await signIn.says(listIsMissing)).toBeVisible();
    expect(friendsTab.heard()).toEqual([listIsMissing]);
  });

  test('should say nothing of the search while the list is missing, however short', async () => {
    followedPlayers.areRefused(429);

    opensAs(all, searchedFor('iri'));

    expect(await signIn.says(listIsMissing)).toBeVisible();
    expect(friendsTab.heard()).toEqual([listIsMissing]);
  });

  test('should say so when everyone found is followed', async () => {
    lichessSearch.finds({Iris_Mori: 1498});
    opensAs(all);

    await friendsTab.searchesFor('iris');

    expect(await signIn.says('Everyone found is already in your list.')).toBeVisible();
  });

  test('should say so when nobody is found', async () => {
    lichessSearch.finds({});
    opensAs(all);

    await friendsTab.searchesFor('zedd');

    expect(await signIn.says('Nobody in your list or on Lichess has a name starting with “zedd”.')).toBeVisible();
  });

  test('should say nobody else was found when Lichess finds nobody and the list has a match', async () => {
    lichessSearch.finds({});
    opensAs(all);

    await friendsTab.searchesFor('iris');

    expect(await signIn.says('Showing your list. Nobody else on Lichess has a name starting with “iris”.'))
      .toBeVisible();
  });

  test('should leave out the player themself', async () => {
    lichessSearch.finds({Ryan_D: 1400, ryan_dahl: 1500});
    opensAs(all);

    await friendsTab.searchesFor('ryan');

    await friendsTab.followButton('ryan_dahl');
    expect(friendsTab.offered()).toEqual(['Follow ryan_dahl']);
  });

  test('should say everyone else is followed when the player is found beside them', async () => {
    followedPlayers.areAt([followedPlayers.someone('ryan_dahl')]);
    lichessSearch.finds({Ryan_D: 1400, ryan_dahl: 1700});
    opensAs(all);

    await friendsTab.searchesFor('ryan');

    expect(await signIn.says('Everyone else found is already in your list.')).toBeVisible();
  });

  test('should say so when the player is the only one found, whoever else their list has', async () => {
    followedPlayers.areAt([followedPlayers.someone('not_ryan_d')]);
    lichessSearch.finds({Ryan_D: 1400});
    opensAs(all);

    await friendsTab.searchesFor('ryan');

    expect(await signIn.says('The only player found on Lichess is you.')).toBeVisible();
    expect(await friendsTab.names()).toEqual(['not_ryan_d']);
  });

  test('should still search the list when Lichess is busy', async () => {
    lichessSearch.isRefused(429);
    opensAs(all);

    await friendsTab.searchesFor('iris');

    expect(await signIn.says('Lichess is busy, so only your own list was searched. Try again in a minute.'))
      .toBeVisible();
    expect(await friendsTab.names()).toEqual(['Iris_Mori', 'sol_iris']);
  });

  test('should still search the list when Lichess does not answer', async () => {
    lichessSearch.isRefused(500);
    opensAs(all);

    await friendsTab.searchesFor('iris');

    expect(await signIn.says('Lichess did not answer, so only your own list was searched. Try again in a minute.'))
      .toBeVisible();
  });

  test('should offer the players found when their ratings are missing', async () => {
    lichessSearch.finds({iris_moreau: 1552});
    lichessSearch.ratingsAreRefused(500);
    opensAs(all);

    await friendsTab.searchesFor('iris');

    expect(await friendsTab.followButton('iris_moreau')).toBeVisible();
    expect(await signIn.says('Lichess did not answer, so the ratings of the players found may be missing here. ' +
      'Reload the page in a minute to ask again.')).toBeVisible();
  });

  test('should say nothing of missing ratings once nobody found is showing', async () => {
    const missing = 'Lichess did not answer, so the ratings of the players found may be missing here. ' +
      'Reload the page in a minute to ask again.';
    lichessSearch.finds({iris_moreau: 1552});
    lichessSearch.ratingsAreRefused(500);
    opensAs(all);
    await friendsTab.searchesFor('iris');
    await signIn.says(missing);

    await friendsTab.searchesFor('iri');

    await waitFor(() => expect(signIn.saysIfAny(missing)).toBeNull());
  });

  test('should give the reason for what is still missing once nobody found is showing', async () => {
    const silent = 'Lichess did not answer, so who is online and when you last played may be missing here. ' +
      'Reload the page in a minute to ask again.';
    followedPlayers.areNotSeen(500);
    followedPlayers.gamesRefused(500);
    lichessSearch.finds({iris_moreau: 1552});
    lichessSearch.ratingsAreRefused(429);
    opensAs(all);
    await signIn.says(silent);
    await friendsTab.searchesFor('iris');
    await signIn.says('Lichess is busy, so who is online, the ratings of the players found, and when you ' +
      'last played may be missing here. Reload the page in a minute to ask again.');

    await friendsTab.searchesFor('iri');

    expect(await signIn.says(silent)).toBeVisible();
  });
});

describe('searching Lichess on a phone', () => {
  test('should offer the players found, and not ask for ratings it does not show', async () => {
    lichessSearch.finds({iris_moreau: 1552});
    const asked = lichessSearch.ratingsAreAskedFor();
    signIn.gamesAt(friendsTab.address, signIn.onAPhone, browserOf(all));

    await friendsTab.searchesFor('iris');

    expect(await friendsTab.followButton('iris_moreau')).toBeVisible();
    await waitFor(async () => expect(await friendsTab.now('iris_moreau')).toBe('offline'));
    expect(asked).toEqual([]);
  });
});

describe('following a player found on Lichess', () => {
  const opensOnIris = (permissions = all) => opensAs(permissions, searchedFor('iris'));

  beforeEach(() => {
    lichessSearch.finds({iris_moreau: 1552, irisviel: 1310});
  });

  test('should put them first in the list, and clear the search', async () => {
    const asked = lichessSearch.letsAPlayerFollow();
    opensOnIris();

    await friendsTab.follows('iris_moreau');

    expect(await signIn.says('You now follow iris_moreau.')).toBeVisible();
    await waitFor(async () =>
      expect(await friendsTab.names()).toEqual(['iris_moreau', 'marco_egret', 'Iris_Mori', 'sol_iris']));
    expect(await friendsTab.rapid('iris_moreau')).toBe('1552');
    expect(await friendsTab.field()).toHaveValue('');
    expect(await friendsTab.field()).toHaveFocus();
    expect(appAddress.shown()).toBe(friendsTab.address);
    expect(asked).toEqual(['iris_moreau']);
  });

  test('should rate them once followed when Lichess did not rate them as found', async () => {
    lichessSearch.ratingsAreRefusedOnce(500);
    lichessSearch.letsAPlayerFollow();
    opensOnIris();
    await signIn.says('Lichess did not answer, so the ratings of the players found may be missing here. ' +
      'Reload the page in a minute to ask again.');

    await friendsTab.follows('iris_moreau');

    await waitFor(async () => expect(await friendsTab.rapid('iris_moreau')).toBe('1552'));
  });

  test('should not ask Lichess to rate them once the player leaves the tab', async () => {
    lichessSearch.ratingsAreRefused(500);
    lichessSearch.letsAPlayerFollow();
    opensOnIris();
    await friendsTab.follows('iris_moreau');
    await signIn.says('You now follow iris_moreau.');
    const asked = lichessSearch.ratingsAreAskedFor();

    await friendsTab.opens('Games');

    expect(asked).toEqual([]);
  });

  test('should say the player is followed when the search changed while Lichess answered', async () => {
    const follow = lichessSearch.holdsTheFollow();
    opensOnIris();
    await friendsTab.follows('iris_moreau');

    await friendsTab.keepsTyping('x');
    follow.lets();

    expect(await signIn.says('You now follow iris_moreau.')).toBeVisible();
  });

  test('should keep a search typed while Lichess answered the follow', async () => {
    const follow = lichessSearch.holdsTheFollow();
    opensOnIris();
    await friendsTab.follows('iris_moreau');
    await friendsTab.searchesFor('otto');

    follow.lets();

    expect(await signIn.says('You now follow iris_moreau.')).toBeVisible();
    expect(await friendsTab.field()).toHaveValue('otto');
    await waitFor(() => expect(appAddress.shown()).toBe(searchedFor('otto')));
  });

  test('should ask when the two last played once they are followed', async () => {
    followedPlayers.playedAt({iris_moreau: Date.now()});
    lichessSearch.letsAPlayerFollow();
    opensOnIris();

    await friendsTab.follows('iris_moreau');

    await waitFor(async () => expect(await friendsTab.lastPlayed('iris_moreau')).toBe('today'));
  });

  test('should not ask when the two last played before they are followed', async () => {
    const asked = followedPlayers.playedAt({sol_iris: Date.now(), marco_egret: Date.now()});
    opensOnIris();
    await friendsTab.followButton('iris_moreau');
    await waitFor(async () => expect(await friendsTab.lastPlayed('sol_iris')).toBe('today'));

    await friendsTab.opens('Friends');

    await waitFor(async () => expect(await friendsTab.lastPlayed('marco_egret')).toBe('today'));
    expect(asked).toEqual(['Iris_Mori', 'sol_iris', 'marco_egret']);
  });

  test('should not be said when Lichess says ok and follows nobody', async () => {
    lichessSearch.saysOkAndFollowsNobody();
    opensOnIris();

    await friendsTab.follows('iris_moreau');

    expect(await signIn.says(
      'Lichess did not add iris_moreau to the players you follow. They may not accept followers.')).toBeVisible();
    expect(friendsTab.offered()).toContain('Follow iris_moreau');
  });

  // rateLimitedMsg, modules/web/src/main/ResponseBuilder.scala:26, for limit.follow, app/controllers/Relation.scala:45
  test('should say Lichess has had too many follows from the player lately', async () => {
    lichessSearch.followIsLimited('Too many requests. Try again later.');
    opensOnIris();

    await friendsTab.follows('iris_moreau');

    expect(await signIn.says('Lichess has had too many follows from you lately, so try again later.')).toBeVisible();
  });

  // MsgPreset.maxFollow, modules/msg/src/main/MsgPreset.scala:15, sent at app/controllers/Relation.scala:53-57
  test('should say the player follows as many players as Lichess allows', async () => {
    lichessSearch.followIsLimited('Follow limit reached!');
    opensOnIris();

    await friendsTab.follows('iris_moreau');

    expect(await signIn.says('You follow as many players as Lichess allows, so unfollow someone to follow another.'))
      .toBeVisible();
  });

  test('should say Lichess is busy when it refuses a follow for any other reason', async () => {
    lichessSearch.followIsRefused(429);
    opensOnIris();

    await friendsTab.follows('iris_moreau');

    expect(await signIn.says('Lichess is busy. Try again in a minute.')).toBeVisible();
  });

  test('should follow one player at a time while Lichess answers', async () => {
    const follow = lichessSearch.holdsTheFollow();
    opensOnIris();
    await friendsTab.follows('iris_moreau');

    await friendsTab.follows('irisviel');

    follow.lets();
    expect(await signIn.says('You now follow iris_moreau.')).toBeVisible();
    expect(follow.asked).toEqual(['iris_moreau']);
  });

  test('should no longer say Lichess’s limit after the player signs out and back in', async () => {
    const limit = 'You follow as many players as Lichess allows, so unfollow someone to follow another.';
    const browser = browserOf(all);
    lichessSearch.followIsLimited('Follow limit reached!');
    signIn.gamesAt(searchedFor('iris'), signIn.asItIs, browser);
    await friendsTab.follows('iris_moreau');
    await signIn.says(limit);

    signIn.signsOutInAnotherTab({browser});
    await signIn.opener();
    signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_madeUp', all);

    expect(await friendsTab.followButton('iris_moreau')).toBeVisible();
    expect(signIn.saysIfAny(limit)).toBeNull();
  });

  test('should go on searching Lichess after its follow limit', async () => {
    lichessSearch.followIsLimited('Too many requests. Try again later.');
    opensOnIris();
    await friendsTab.follows('iris_moreau');
    await signIn.says('Lichess has had too many follows from you lately, so try again later.');

    await friendsTab.keepsTyping('v');

    expect(await friendsTab.followButton('irisviel')).toBeVisible();
  });

  test('should say Lichess is busy when it asked for a rest before the follow', async () => {
    lichessSearch.ratingsAreRefused(429);
    const asked = lichessSearch.letsAPlayerFollow();
    opensOnIris();

    await friendsTab.follows('iris_moreau');

    expect(await signIn.says('Lichess is busy. Try again in a minute.')).toBeVisible();
    expect(asked).toEqual([]);
  });

  test('should say Lichess did not add a player whose account is gone', async () => {
    lichessSearch.followIsRefused(404);
    opensOnIris();

    await friendsTab.follows('iris_moreau');

    expect(await signIn.says(
      'Lichess did not add iris_moreau to the players you follow. They may not accept followers.'
    )).toBeVisible();
  });

  test('should say the player may not have been added when Lichess does not answer', async () => {
    lichessSearch.followIsRefused(500);
    opensOnIris();

    await friendsTab.follows('iris_moreau');

    expect(await signIn.says(
      'Lichess did not answer, so iris_moreau may not have been added. Reload the page to see.'
    )).toBeVisible();
  });
});

describe('asking Lichess for leave to follow players', () => {
  const question = 'Lichess has not let this site follow players for you. Continue to Lichess, and it asks you ' +
    'whether this site may.';

  beforeEach(() => {
    lichessSearch.finds({iris_moreau: 1552});
  });

  test('should come at the first Follow, which sends nothing', async () => {
    const asked = lichessSearch.letsAPlayerFollow();
    const {leftFor} = opensAs(twoPermissions, searchedFor('iris'));
    await friendsTab.followButton('iris_moreau');
    expect(friendsTab.approvalIfAny()).toBeNull();

    await friendsTab.follows('iris_moreau');

    expect(await signIn.says(question)).toBeVisible();
    expect(await friendsTab.approval()).toBeVisible();
    expect(asked).toEqual([]);
    expect(leftFor()).toEqual([]);
  });

  test('should come when Lichess says it has no leave', async () => {
    lichessSearch.followIsRefused(403);
    opensAs(all, searchedFor('iris'));

    await friendsTab.follows('iris_moreau');

    expect(await signIn.says(question)).toBeVisible();
    expect(await friendsTab.approval()).toBeVisible();
  });

  test('should bring the player back to their search, to press Follow again', async () => {
    const asked = lichessSearch.letsAPlayerFollow();
    signIn.answers();
    signIn.accessTaken();
    const {leftFor, closes, browser, page} = opensAs(twoPermissions, searchedFor('iris'));
    await friendsTab.follows('iris_moreau');
    await friendsTab.asksLichess();
    await waitFor(() => expect(leftFor()).toHaveLength(1));
    const address = new URL(leftFor()[0]);
    closes();

    signIn.comesBack({address, browser, page}, {code: 'given'});

    await friendsTab.followButton('iris_moreau');
    expect(address.searchParams.get('scope')).toBe('board:play follow:read follow:write');
    expect(appAddress.shown()).toBe(searchedFor('iris'));
    expect(asked).toEqual([]);
    await friendsTab.follows('iris_moreau');
    expect(await signIn.says('You now follow iris_moreau.')).toBeVisible();
  });
});
