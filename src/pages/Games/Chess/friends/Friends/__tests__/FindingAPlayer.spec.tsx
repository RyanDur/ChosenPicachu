import {waitFor} from '@testing-library/react';
import {Paths} from '@navigation';
import {environment} from '@transport';
import {appAddress} from '@__test_support/appAddress';
import {FreshBrowser} from '@__test_support/freshBrowser';
import type {PageTime} from '@page/pageTime';
import {followedPlayers, lichessSearch, lichessSignIn, listedGames, playersAccess} from '@components/lichess/__test_support';
import {playersTime} from '../../../__test_support/playersTime';
import {typingPauseWaitMilliseconds} from '../../../__test_support/typingPauseWaitMilliseconds';
import {newGame} from '../../../newGame/NewGame/__test_support/newGame';
import {friends} from '../__test_support/friends';
import {signIn} from '../../../seat/__test_support/signIn';

const twoPermissions = ['board:play', 'follow:read'];

const all = [...twoPermissions, 'follow:write'];

const browserOf = (permissions: readonly string[]): FreshBrowser => {
  const browser = signIn.siteBrowser();
  signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_madeUp', permissions);
  return browser;
};

const opensAs = (permissions: readonly string[], at = friends.address) =>
  signIn.gamesAt(at, signIn.asItIs, browserOf(permissions));

const comesFromHome = (at: string, time?: PageTime) => signIn.gamesAfter(Paths.home, at, browserOf(all), time);

const searchedFor = (words: string): string => `${friends.address}&games-friends-search=${words}`;

const mostSentOf = (start: string): Readonly<Record<string, number>> =>
  Object.fromEntries(Array.from({length: 12}, (_, at) => [`${start}${at + 1}`, 1500]));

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

    await friends.searchesFor('iri');

    expect(await friends.names()).toEqual(['Iris_Mori', 'sol_iris']);
    expect(await friends.announces('Showing 1 to 2 of 2 in your list that match.')).toBeVisible();
  });

  test('should say so when nobody on Lichess has a name of those three letters', async () => {
    opensAs(all);

    await friends.searchesFor('zed');

    expect(await friends.announces(
      'Nobody on Lichess is named “zed”. Type 4 letters or more to search by how a name starts.'
    )).toBeVisible();
  });

  test('should find a player whose whole name is two letters', async () => {
    lichessSearch.finds({ab: 1500});
    opensAs(all);

    await friends.searchesFor('ab');

    expect(await friends.followButton('ab')).toBeVisible();
  });

  test('should find nobody when the account with that name is closed', async () => {
    lichessSearch.hasClosed('ab');
    opensAs(all);

    await friends.searchesFor('ab');

    expect(await friends.announces(
      'Nobody on Lichess is named “ab”. Type 4 letters or more to search by how a name starts.'
    )).toBeVisible();
  });

  test('should ask for four letters after one', async () => {
    opensAs(all);

    await friends.searchesFor('z');

    expect(await friends.announces('Nobody in your list matches. Type 4 letters or more to search all of Lichess.'))
      .toBeVisible();
  });

  test('should show the list alone, with no word of Lichess, for a search Lichess cannot be asked for', async () => {
    opensAs(all);

    await friends.searchesFor('_iris');

    await waitFor(() => expect(appAddress.shown()).toBe(searchedFor('_iris')));
    expect(await friends.announces('Showing your list.')).toBeVisible();
    expect(await friends.names()).toEqual(['sol_iris']);
  });

  test('should ask Lichess only for a search it can be asked for', async () => {
    const asked = lichessSearch.finds({iris_moreau: 1552});
    opensAs(all);
    await friends.searchesFor('_iris');
    await waitFor(() => expect(appAddress.shown()).toBe(searchedFor('_iris')));

    await friends.searchesFor('iris');

    expect(await friends.followButton('iris_moreau')).toBeVisible();
    expect(asked).toEqual(['iris']);
  });

  test('should not ask Lichess for the search in the address while the player is on the Games tab', async () => {
    const asked = lichessSearch.finds({iris_moreau: 1552});
    opensAs(all, `${Paths.games}?games-friends-search=iris`);
    await waitFor(async () => expect(await newGame.suggested()).toContain('marco_egret'));

    await friends.opens('Friends');

    expect(await friends.names()).toEqual(['marco_egret', 'Iris_Mori', 'sol_iris']);
    expect(asked).toEqual([]);
  });

  test('should not ask Lichess for the search in the address while the list is missing', async () => {
    const asked = lichessSearch.finds({iris_moreau: 1552});
    followedPlayers.areRefused(500);
    opensAs(all, searchedFor('iris'));
    await friends.announces('Lichess did not answer, so the players you follow are missing here. ' +
      'Reload the page in a minute to ask again.');
    followedPlayers.areAt([followedPlayers.someone('marco_egret')]);

    await friends.opens('Games');

    await waitFor(async () => expect(await newGame.suggested()).toContain('marco_egret'));
    expect(asked).toEqual([]);
  });

  test('should say nobody matches, with no word of Lichess, for a search Lichess cannot be asked for', async () => {
    opensAs(all);

    await friends.searchesFor('iris m');

    await waitFor(() => expect(appAddress.shown()).toBe(searchedFor('iris+m')));
    expect(await friends.announces('Nobody in your list matches.')).toBeVisible();
  });

  test('should be in the address, from the first page', async () => {
    followedPlayers.areAt(followedPlayers.manyOf(20));
    opensAs(all, `${friends.address}&games-friends-page=2`);

    await friends.searchesFor('fri');

    await waitFor(() => expect(appAddress.shown()).toBe(searchedFor('fri')));
    expect(await friends.announces('Showing 1 to 8 of 20 in your list that match.')).toBeVisible();
  });

  test('should stay out of the address while the player is still typing', async () => {
    lichessSearch.finds({});
    opensAs(all);

    await friends.searchesFor('iris');

    expect(appAddress.shown()).toBe(friends.address);
    await waitFor(() => expect(appAddress.shown()).toBe(searchedFor('iris')));
  });

  test('should be in the address as soon as the player leaves the field', async () => {
    lichessSearch.finds({});
    opensAs(all);
    await friends.searchesFor('iris');

    await friends.leavesSearch();

    expect(appAddress.shown()).toBe(searchedFor('iris'));
  });

  test('should be emptied when the Friends tab drops it from the address', async () => {
    lichessSearch.finds({});
    opensAs(all);
    await friends.searchesFor('iris');
    await waitFor(() => expect(appAddress.shown()).toBe(searchedFor('iris')));

    await friends.opens('Friends');

    expect(appAddress.shown()).toBe(friends.address);
    expect(await friends.field()).toHaveValue('');
  });

  test('should keep a space typed before a pause', async () => {
    lichessSearch.finds({});
    opensAs(all);
    await friends.searchesFor('iris ');
    await waitFor(() => expect(appAddress.shown()).toBe(searchedFor('iris')));

    await friends.keepsTyping('m');

    expect(await friends.field()).toHaveValue('iris m');
  });

  test('should keep the caret where the player edits, across the write', async () => {
    lichessSearch.finds({});
    opensAs(all);
    await friends.searchesFor('imori');
    await waitFor(() => expect(appAddress.shown()).toBe(searchedFor('imori')));
    await friends.typesAt(1, 'r');
    await waitFor(() => expect(appAddress.shown()).toBe(searchedFor('irmori')));

    await friends.typesAtCaret('x');

    expect(await friends.field()).toHaveValue('irxmori');
  });

  test('should leave the search Back reaches inside the pause as it was', async () => {
    const {time, passes} = playersTime.stepped();
    lichessSearch.finds({});
    followedPlayers.areAt(followedPlayers.manyOf(20));
    comesFromHome(searchedFor('fri'), time);
    await friends.list();
    await friends.turnsTo('Next');
    await friends.keepsTyping('e');

    await appAddress.backWhileTyping();
    await waitFor(() => expect(appAddress.shown()).toBe(searchedFor('fri')));
    await passes(typingPauseWaitMilliseconds);

    expect(appAddress.shown()).toBe(searchedFor('fri'));
    expect(await friends.field()).toHaveValue('fri');
  });

  test('should turn the pages of the search shown, before it reaches the address', async () => {
    lichessSearch.finds({});
    followedPlayers.areAt(followedPlayers.manyOf(20));
    opensAs(all, `${friends.address}&games-friends-page=3`);
    await friends.list();

    await friends.keepsTyping('fri');
    await friends.turnsTo('Page 2');

    expect(await friends.announces('Showing 9 to 16 of 20 in your list that match.')).toBeVisible();
    expect(await friends.field()).toHaveValue('fri');
  });

  test('should stay on as the pages turn', async () => {
    followedPlayers.areAt(followedPlayers.manyOf(20));
    opensAs(all, searchedFor('fri'));
    await friends.list();

    await friends.turnsTo('Next');

    expect(await friends.announces('Showing 9 to 16 of 20 in your list that match.')).toBeVisible();
    expect(await friends.field()).toHaveValue('fri');
  });

  test('should be one step for Back, however many letters were typed', async () => {
    comesFromHome(Paths.games);
    await friends.opens('Friends');
    await friends.searchesFor('iri');

    await appAddress.back();

    expect(appAddress.shown()).toBe(Paths.games);
  });

  test('should show the search the player goes back to', async () => {
    lichessSearch.finds({});
    followedPlayers.areAt(followedPlayers.manyOf(20));
    comesFromHome(searchedFor('fri'));
    await friends.list();
    await friends.turnsTo('Next');
    await friends.searchesFor('friend_1');

    await appAddress.back();

    await waitFor(async () => expect(await friends.field()).toHaveValue('fri'));
  });

  test('should be there for someone who follows nobody', async () => {
    followedPlayers.areAt([]);

    opensAs(all);

    expect(await friends.field()).toBeVisible();
  });
});

describe('searching Lichess', () => {
  const listIsMissing =
    'Lichess is busy, so the players you follow are missing here. Reload the page in a minute to ask again.';

  test('should show the players not yet followed, apart from the list', async () => {
    followedPlayers.areAround({iris_moreau: 'playing'});
    lichessSearch.finds({Iris_Mori: 1498, iris_moreau: 1552, irisviel: 1310});
    opensAs(all);

    await friends.searchesFor('iris');

    expect(await friends.followButton('iris_moreau')).toBeVisible();
    expect(await friends.names()).toEqual(
      ['Iris_Mori', 'sol_iris', 'On Lichess, not in your list', 'iris_moreau', 'irisviel']
    );
    expect(await friends.announces('Lichess found players you don’t follow yet.')).toBeVisible();
    expect(await friends.rapid('iris_moreau')).toBe('1552');
    await waitFor(async () => expect(await friends.now('iris_moreau')).toBe('playing'));
    expect(await friends.lastPlayed('iris_moreau')).toBe('not known');
  });

  test('should wait for the player to stop typing', async () => {
    const asked = lichessSearch.finds({iris_moreau: 1552});
    opensAs(all);

    await friends.searchesFor('iris_m');

    await friends.followButton('iris_moreau');
    expect(asked).toEqual(['iris_m']);
  });

  test('should say only what the list shows while the player is still typing', async () => {
    lichessSearch.finds({iris_moreau: 1552});
    opensAs(all);

    await friends.searchesFor('iris');

    expect(await friends.announces('Showing your list.')).toBeVisible();
    expect(await friends.saysIfAny('Searching Lichess.')).toBeNull();
  });

  test('should say when it is under way', async () => {
    lichessSearch.finds({iris_moreau: 1552});
    opensAs(all);

    await friends.searchesFor('iris');

    expect(await friends.announces('Searching Lichess.')).toBeVisible();
    expect(await friends.announces('Lichess found someone you don’t follow yet.')).toBeVisible();
  });

  test('should say it is under way when the player goes back to a search they made before', async () => {
    lichessSearch.finds({iris_moreau: 1552});
    opensAs(all);
    await friends.searchesFor('iris');
    await friends.followButton('iris_moreau');
    await friends.searchesFor('i');
    await waitFor(() => expect(appAddress.shown()).toBe(searchedFor('i')));
    lichessSearch.isUnanswered();

    await friends.searchesFor('iris');

    expect(await friends.announces('Searching Lichess.')).toBeVisible();
  });

  test('should say nothing of the search while the list is missing', async () => {
    followedPlayers.areRefused(429);
    lichessSearch.finds({iris_moreau: 1552});

    opensAs(all, searchedFor('iris'));

    expect(await friends.announces(listIsMissing)).toBeVisible();
    expect(friends.heard()).toEqual([listIsMissing]);
  });

  test('should say nothing of the search while the list is missing, however short', async () => {
    followedPlayers.areRefused(429);

    opensAs(all, searchedFor('iri'));

    expect(await friends.announces(listIsMissing)).toBeVisible();
    expect(friends.heard()).toEqual([listIsMissing]);
  });

  test('should say so when everyone found is followed', async () => {
    lichessSearch.finds({Iris_Mori: 1498});
    opensAs(all);

    await friends.searchesFor('iris');

    expect(await friends.announces('Everyone found is already in your list.')).toBeVisible();
  });

  test('should say to type more when everyone is followed out of as many as Lichess sends', async () => {
    followedPlayers.areAt(followedPlayers.manyOf(12));
    lichessSearch.finds(mostSentOf('friend_'));
    opensAs(all);

    await friends.searchesFor('friend');

    expect(await friends.announces(
      'Everyone Lichess found first is already in your list. Type more of the name to find others.'
    )).toBeVisible();
  });

  test('should say so when nobody is found', async () => {
    lichessSearch.finds({});
    opensAs(all);

    await friends.searchesFor('zedd');

    expect(await friends.announces('Nobody in your list or on Lichess has a name starting with “zedd”.')).toBeVisible();
  });

  test('should say nobody else was found when Lichess finds nobody and the list has a match', async () => {
    lichessSearch.finds({});
    opensAs(all);

    await friends.searchesFor('iris');

    expect(await friends.announces('Showing your list. Nobody else on Lichess has a name starting with “iris”.'))
      .toBeVisible();
  });

  test('should leave out the player themself', async () => {
    lichessSearch.finds({Ryan_D: 1400, ryan_dahl: 1500});
    opensAs(all);

    await friends.searchesFor('ryan');

    await friends.followButton('ryan_dahl');
    expect(friends.offered()).toEqual(['Follow ryan_dahl']);
  });

  test('should say everyone else is followed when the player is found beside them', async () => {
    followedPlayers.areAt([followedPlayers.someone('ryan_dahl')]);
    lichessSearch.finds({Ryan_D: 1400, ryan_dahl: 1700});
    opensAs(all);

    await friends.searchesFor('ryan');

    expect(await friends.announces('Everyone else found is already in your list.')).toBeVisible();
  });

  test('should say to type more when the player is among as many as Lichess sends', async () => {
    const others = mostSentOf('ryan_');
    followedPlayers.areAt(Object.keys(others).map(name => followedPlayers.someone(name)));
    lichessSearch.finds({Ryan_D: 1400, ...others});
    opensAs(all);

    await friends.searchesFor('ryan');

    expect(await friends.announces(
      'Everyone else Lichess found first is already in your list. Type more of the name to find others.'
    )).toBeVisible();
  });

  test('should say so when the player is the only one found, whoever else their list has', async () => {
    followedPlayers.areAt([followedPlayers.someone('not_ryan_d')]);
    lichessSearch.finds({Ryan_D: 1400});
    opensAs(all);

    await friends.searchesFor('ryan');

    expect(await friends.announces('The only player found on Lichess is you.')).toBeVisible();
    expect(await friends.names()).toEqual(['not_ryan_d']);
  });

  test('should still search the list when Lichess is busy', async () => {
    lichessSearch.isRefused(429);
    opensAs(all);

    await friends.searchesFor('iris');

    expect(await friends.announces('Lichess is busy, so only your own list was searched. Try again in a minute.'))
      .toBeVisible();
    expect(await friends.names()).toEqual(['Iris_Mori', 'sol_iris']);
  });

  test('should still search the list when Lichess does not answer', async () => {
    lichessSearch.isRefused(500);
    opensAs(all);

    await friends.searchesFor('iris');

    expect(await friends.announces('Lichess did not answer, so only your own list was searched. Try again in a minute.'))
      .toBeVisible();
  });

  test('should offer the players found when their ratings are missing', async () => {
    lichessSearch.finds({iris_moreau: 1552});
    lichessSearch.ratingsAreRefused(500);
    opensAs(all);

    await friends.searchesFor('iris');

    expect(await friends.followButton('iris_moreau')).toBeVisible();
    expect(await friends.announces('Lichess did not answer, so the ratings of the players found may be missing here. ' +
      'Reload the page in a minute to ask again.')).toBeVisible();
  });

  test('should not ask for ratings again after Lichess did not send them', async () => {
    lichessSearch.finds({iris_moreau: 1552, otto_fern: 1420});
    lichessSearch.ratingsAreRefused(500);
    opensAs(all);
    await friends.searchesFor('iris');
    await friends.announces('Lichess did not answer, so the ratings of the players found may be missing here. ' +
      'Reload the page in a minute to ask again.');
    const asked = lichessSearch.ratingsAreAskedFor();

    await friends.searchesFor('otto');

    await waitFor(async () => expect(await friends.now('otto_fern')).toBe('offline'));
    expect(asked).toEqual([]);
  });

  test('should keep the ratings it has when the player goes back to a search', async () => {
    lichessSearch.finds({iris_moreau: 1552, otto_fern: 1420, vera_petrov: 1300});
    opensAs(all);
    await friends.searchesFor('iris');
    await waitFor(async () => expect(await friends.rapid('iris_moreau')).toBe('1552'));
    await friends.searchesFor('otto');
    await waitFor(async () => expect(await friends.rapid('otto_fern')).toBe('1420'));
    const asked = lichessSearch.ratingsAreAskedFor();

    await friends.searchesFor('iris');
    await friends.followButton('iris_moreau');
    await friends.searchesFor('vera');

    await waitFor(() => expect(asked).toEqual(['vera_petrov']));
  });

  test('should say nothing of missing ratings once nobody found is showing', async () => {
    const missing = 'Lichess did not answer, so the ratings of the players found may be missing here. ' +
      'Reload the page in a minute to ask again.';
    lichessSearch.finds({iris_moreau: 1552});
    lichessSearch.ratingsAreRefused(500);
    opensAs(all);
    await friends.searchesFor('iris');
    await friends.announces(missing);

    await friends.searchesFor('iri');

    await waitFor(async () => expect(await friends.saysIfAny(missing)).toBeNull());
  });

  test('should give the reason for what is still missing once nobody found is showing', async () => {
    const silent = 'Lichess did not answer, so who is online and when you last played may be missing here. ' +
      'Reload the page in a minute to ask again.';
    followedPlayers.areNotSeen(500);
    followedPlayers.gamesRefused(500);
    lichessSearch.finds({iris_moreau: 1552});
    lichessSearch.ratingsAreRefused(429);
    opensAs(all);
    await friends.announces(silent);
    await friends.searchesFor('iris');
    await friends.announces('Lichess is busy, so who is online, the ratings of the players found, and when you ' +
      'last played may be missing here. Reload the page in a minute to ask again.');

    await friends.searchesFor('iri');

    expect(await friends.announces(silent)).toBeVisible();
  });
});

describe('coming back to a search after leaving the Friends tab', () => {
  const missingRatings = 'Lichess did not answer, so the ratings of the players found may be missing here. ' +
    'Reload the page in a minute to ask again.';

  const leavesAndComesBack = async () => {
    await friends.opens('Games');
    await appAddress.back();
  };

  test('should rate the players found afresh', async () => {
    lichessSearch.finds({iris_moreau: 1552});
    comesFromHome(searchedFor('iris'));
    await waitFor(async () => expect(await friends.rapid('iris_moreau')).toBe('1552'));
    lichessSearch.finds({iris_moreau: 1600});

    await leavesAndComesBack();

    await waitFor(async () => expect(await friends.rapid('iris_moreau')).toBe('1600'));
  });

  test('should ask again for the ratings Lichess did not send', async () => {
    lichessSearch.finds({iris_moreau: 1552});
    lichessSearch.ratingsAreRefusedOnce(500);
    comesFromHome(searchedFor('iris'));
    await friends.announces(missingRatings);

    await leavesAndComesBack();

    await waitFor(async () => expect(await friends.rapid('iris_moreau')).toBe('1552'));
    expect(await friends.saysIfAny(missingRatings)).toBeNull();
  });

  test('should offer nobody while the list is asked for again', async () => {
    followedPlayers.areCutShort([followedPlayers.someone('marco_egret')]);
    lichessSearch.finds({iris_moreau: 1552});
    comesFromHome(searchedFor('iris'));
    await friends.followButton('iris_moreau');
    const list = followedPlayers.areHeld();

    await leavesAndComesBack();

    await list.next();
    expect(friends.offered()).toEqual([]);
  });
});

describe('searching Lichess on a phone', () => {
  test('should say nothing of the ratings missing from the column a phone leaves off', async () => {
    const missing = 'Lichess did not answer, so the ratings of the players found may be missing here. ' +
      'Reload the page in a minute to ask again.';
    lichessSearch.finds({iris_moreau: 1552});
    lichessSearch.ratingsAreRefused(500);
    const {page} = opensAs(all, searchedFor('iris'));
    await friends.announces(missing);

    page.turnsInto('phone');

    await waitFor(async () => expect(await friends.saysIfAny(missing)).toBeNull());
    expect(await friends.followButton('iris_moreau')).toBeVisible();
  });

  test('should offer the players found, and not ask for ratings it does not show', async () => {
    lichessSearch.finds({iris_moreau: 1552});
    const asked = lichessSearch.ratingsAreAskedFor();
    signIn.gamesAt(friends.address, signIn.phoneVariant, browserOf(all));

    await friends.searchesFor('iris');

    expect(await friends.followButton('iris_moreau')).toBeVisible();
    await waitFor(async () => expect(await friends.now('iris_moreau')).toBe('offline'));
    expect(asked).toEqual([]);
  });
});

describe('following a player found on Lichess', () => {
  const opensOnIris = (permissions = all) => opensAs(permissions, searchedFor('iris'));

  beforeEach(() => {
    lichessSearch.finds({iris_moreau: 1552, irisviel: 1310});
  });

  test('should put them first in the list, and clear the search', async () => {
    const asked = lichessSearch.letsPlayerFollow();
    opensOnIris();

    await friends.follows('iris_moreau');

    expect(await friends.announces('You now follow iris_moreau.')).toBeVisible();
    await waitFor(async () =>
      expect(await friends.names()).toEqual(['iris_moreau', 'marco_egret', 'Iris_Mori', 'sol_iris']));
    expect(await friends.rapid('iris_moreau')).toBe('1552');
    expect(await friends.field()).toHaveValue('');
    expect(await friends.field()).toHaveFocus();
    expect(appAddress.shown()).toBe(friends.address);
    expect(asked).toEqual(['iris_moreau']);
  });

  test('should no longer be said once the player types again', async () => {
    lichessSearch.letsPlayerFollow();
    opensOnIris();
    await friends.follows('iris_moreau');
    await friends.announces('You now follow iris_moreau.');

    await friends.keepsTyping('o');

    expect(await friends.field()).toHaveValue('o');
    expect(await friends.saysIfAny('You now follow iris_moreau.')).toBeNull();
  });

  test('should no longer be said once the player has left the tab', async () => {
    lichessSearch.letsPlayerFollow();
    opensOnIris();
    await friends.follows('iris_moreau');
    await friends.announces('You now follow iris_moreau.');
    await friends.opens('Games');

    await friends.opens('Friends');

    await friends.row('iris_moreau');
    expect(await friends.saysIfAny('You now follow iris_moreau.')).toBeNull();
  });

  test('should leave the focus where it is when the player comes back to the tab', async () => {
    lichessSearch.letsPlayerFollow();
    opensOnIris();
    await friends.follows('iris_moreau');
    await waitFor(async () => expect(await friends.field()).toHaveFocus());
    await friends.opens('Games');

    await friends.opens('Friends');

    expect(await friends.field()).not.toHaveFocus();
  });

  test('should put them in the list and say nothing when Lichess answers after the player left the tab', async () => {
    const follow = lichessSearch.holdsFollow();
    opensOnIris();
    await friends.follows('iris_moreau');
    await friends.opens('Games');
    follow.lets();

    await friends.opens('Friends');

    expect(await friends.row('iris_moreau')).toBeVisible();
    expect(await friends.saysIfAny('You now follow iris_moreau.')).toBeNull();
  });

  test('should list them once when Lichess’s list has them before the follow is answered', async () => {
    const follow = lichessSearch.holdsFollow();
    followedPlayers.areCutShort([followedPlayers.someone('marco_egret')]);
    opensOnIris();
    await friends.follows('iris_moreau');
    await friends.opens('Games');
    followedPlayers.areAt([followedPlayers.someone('marco_egret'), followedPlayers.someone('iris_moreau')]);
    await friends.opens('Friends');

    follow.lets();

    await waitFor(async () => expect(await friends.names()).toEqual(['iris_moreau', 'marco_egret']));
  });

  test('should leave a list Lichess cut short as one that may be missing players', async () => {
    followedPlayers.areCutShort([followedPlayers.someone('marco_egret')]);
    lichessSearch.letsPlayerFollow();
    opensOnIris();

    await friends.follows('iris_moreau');

    await waitFor(async () => expect(await friends.names()).toEqual(['iris_moreau', 'marco_egret']));
    expect(await friends.announces('Lichess stopped before the end of your list, so some players may be missing here. ' +
      'Reload the page in a minute to ask again.')).toBeVisible();
  });

  test('should keep the rating they were found with once the player has left the tab', async () => {
    lichessSearch.letsPlayerFollow();
    opensOnIris();
    await waitFor(async () => expect(await friends.rapid('iris_moreau')).toBe('1552'));
    await friends.follows('iris_moreau');
    await friends.announces('You now follow iris_moreau.');
    await friends.opens('Games');
    const asked = lichessSearch.ratingsAreAskedFor();

    await friends.opens('Friends');

    await waitFor(async () => expect(await friends.now('iris_moreau')).toBe('offline'));
    expect(await friends.rapid('iris_moreau')).toBe('1552');
    expect(asked).toEqual([]);
  });

  test('should rate them once followed when Lichess did not rate them as found', async () => {
    lichessSearch.ratingsAreRefusedOnce(500);
    lichessSearch.letsPlayerFollow();
    opensOnIris();
    await friends.announces('Lichess did not answer, so the ratings of the players found may be missing here. ' +
      'Reload the page in a minute to ask again.');

    await friends.follows('iris_moreau');

    await waitFor(async () => expect(await friends.rapid('iris_moreau')).toBe('1552'));
  });

  test('should ask Lichess to rate them only once the player is back on the tab', async () => {
    lichessSearch.ratingsAreRefused(500);
    lichessSearch.letsPlayerFollow();
    opensOnIris();
    await friends.follows('iris_moreau');
    await friends.announces('You now follow iris_moreau.');
    const asked = lichessSearch.ratingsAreAskedFor();

    await friends.opens('Games');
    lichessSearch.finds({iris_moreau: 1552});
    await friends.opens('Friends');

    await waitFor(async () => expect(await friends.rapid('iris_moreau')).toBe('1552'));
    expect(asked).toEqual([]);
  });

  test('should say the player is followed when the search changed while Lichess answered', async () => {
    const follow = lichessSearch.holdsFollow();
    opensOnIris();
    await friends.follows('iris_moreau');

    await friends.keepsTyping('x');
    follow.lets();

    expect(await friends.announces('You now follow iris_moreau.')).toBeVisible();
  });

  test('should keep a search typed while Lichess answered the follow', async () => {
    const follow = lichessSearch.holdsFollow();
    opensOnIris();
    await friends.follows('iris_moreau');
    await friends.searchesFor('otto');

    follow.lets();

    expect(await friends.announces('You now follow iris_moreau.')).toBeVisible();
    expect(await friends.field()).toHaveValue('otto');
    await waitFor(() => expect(appAddress.shown()).toBe(searchedFor('otto')));
  });

  test('should ask when the two last played once they are followed', async () => {
    followedPlayers.playedAt({iris_moreau: Date.now()});
    lichessSearch.letsPlayerFollow();
    opensOnIris();

    await friends.follows('iris_moreau');

    await waitFor(async () => expect(await friends.lastPlayed('iris_moreau')).toBe('today'));
  });

  test('should not ask when the two last played before they are followed', async () => {
    const asked = followedPlayers.playedAt({sol_iris: Date.now(), marco_egret: Date.now()});
    opensOnIris();
    await friends.followButton('iris_moreau');
    await waitFor(async () => expect(await friends.lastPlayed('sol_iris')).toBe('today'));

    await friends.opens('Friends');

    await waitFor(async () => expect(await friends.lastPlayed('marco_egret')).toBe('today'));
    expect(asked).not.toContain('iris_moreau');
  });

  test('should not be said when Lichess says ok and follows nobody', async () => {
    lichessSearch.saysOkAndFollowsNobody();
    opensOnIris();

    await friends.follows('iris_moreau');

    expect(await friends.announces(
      'Lichess did not add iris_moreau to the players you follow. They may not accept followers.')).toBeVisible();
    expect(friends.offered()).toContain('Follow iris_moreau');
  });

  // rateLimitedMsg, modules/web/src/main/ResponseBuilder.scala:26, for limit.follow, app/controllers/Relation.scala:45
  test('should say Lichess has had too many follows from the player lately', async () => {
    lichessSearch.followIsLimited('Too many requests. Try again later.');
    opensOnIris();

    await friends.follows('iris_moreau');

    expect(await friends.announces('Lichess has had too many follows from you lately, so try again later.'))
      .toBeVisible();
  });

  // MsgPreset.maxFollow, modules/msg/src/main/MsgPreset.scala:15, sent at app/controllers/Relation.scala:53-57
  test('should say the player follows as many players as Lichess allows', async () => {
    lichessSearch.followIsLimited('Follow limit reached!');
    opensOnIris();

    await friends.follows('iris_moreau');

    expect(await friends.announces('You follow as many players as Lichess allows, so unfollow someone to follow another.'))
      .toBeVisible();
  });

  test('should say Lichess is busy when it refuses a follow for any other reason', async () => {
    lichessSearch.followIsRefused(429);
    opensOnIris();

    await friends.follows('iris_moreau');

    expect(await friends.announces('Lichess is busy. Try again in a minute.')).toBeVisible();
  });

  test('should follow one player at a time while Lichess answers', async () => {
    const follow = lichessSearch.holdsFollow();
    opensOnIris();
    await friends.follows('iris_moreau');

    await friends.follows('irisviel');

    follow.lets();
    expect(await friends.announces('You now follow iris_moreau.')).toBeVisible();
    expect(follow.asked).toEqual(['iris_moreau']);
  });

  test('should no longer say Lichess’s limit after the player signs out and back in', async () => {
    const limit = 'You follow as many players as Lichess allows, so unfollow someone to follow another.';
    const browser = browserOf(all);
    lichessSearch.followIsLimited('Follow limit reached!');
    signIn.gamesAt(searchedFor('iris'), signIn.asItIs, browser);
    await friends.follows('iris_moreau');
    await friends.announces(limit);

    signIn.signsOutInAnotherTab({browser});
    await signIn.opener();
    signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_madeUp', all);

    expect(await friends.followButton('iris_moreau')).toBeVisible();
    expect(await friends.saysIfAny(limit)).toBeNull();
  });

  test('should go on searching Lichess after its follow limit', async () => {
    lichessSearch.followIsLimited('Too many requests. Try again later.');
    opensOnIris();
    await friends.follows('iris_moreau');
    await friends.announces('Lichess has had too many follows from you lately, so try again later.');

    await friends.keepsTyping('v');

    expect(await friends.followButton('irisviel')).toBeVisible();
  });

  test('should say Lichess is busy when it asked for a rest before the follow', async () => {
    lichessSearch.ratingsAreRefused(429);
    const asked = lichessSearch.letsPlayerFollow();
    opensOnIris();

    await friends.follows('iris_moreau');

    expect(await friends.announces('Lichess is busy. Try again in a minute.')).toBeVisible();
    expect(asked).toEqual([]);
  });

  test('should say Lichess did not add a player whose account is gone', async () => {
    lichessSearch.followIsRefused(404);
    opensOnIris();

    await friends.follows('iris_moreau');

    expect(await friends.announces(
      'Lichess did not add iris_moreau to the players you follow. They may not accept followers.'
    )).toBeVisible();
  });

  test('should say the player may not have been added when Lichess does not answer', async () => {
    lichessSearch.followIsRefused(500);
    opensOnIris();

    await friends.follows('iris_moreau');

    expect(await friends.announces(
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
    const asked = lichessSearch.letsPlayerFollow();
    const {leftFor} = opensAs(twoPermissions, searchedFor('iris'));
    await friends.followButton('iris_moreau');
    expect(friends.approvalIfAny()).toBeNull();

    await friends.follows('iris_moreau');

    expect(await friends.announces(question)).toBeVisible();
    expect(await friends.approval()).toBeVisible();
    expect(asked).toEqual([]);
    expect(leftFor()).toEqual([]);
  });

  test('should come when Lichess says it has no leave', async () => {
    lichessSearch.followIsRefused(403);
    opensAs(all, searchedFor('iris'));

    await friends.follows('iris_moreau');

    expect(await friends.announces(question)).toBeVisible();
    expect(await friends.approval()).toBeVisible();
  });

  const comesBackFromLichess = async () => {
    const {time, passes} = playersTime.stepped();
    const asked = lichessSearch.letsPlayerFollow();
    lichessSignIn.answers();
    playersAccess.taken();
    const {leftFor, closes, browser, page} = opensAs(twoPermissions, searchedFor('iris'));
    await friends.follows('iris_moreau');
    await friends.asksLichess();
    await waitFor(() => expect(leftFor()).toHaveLength(1));
    const address = new URL(leftFor()[0]);
    closes();

    signIn.comesBack({address, browser, page}, {code: 'given'}, signIn.asItIs, time);
    await friends.followButton('iris_moreau');
    return {address, asked, passes};
  };

  test('should bring the player back to their search, with nobody followed yet', async () => {
    const {address, asked, passes} = await comesBackFromLichess();

    await passes(1);

    expect(address.searchParams.get('scope')).toBe('board:play follow:read follow:write');
    expect(appAddress.shown()).toBe(searchedFor('iris'));
    expect(asked).toEqual([]);
  });

  test('should let the player press Follow again once they are back', async () => {
    const {passes} = await comesBackFromLichess();
    await passes(1);

    await friends.follows('iris_moreau');

    expect(await friends.announces('You now follow iris_moreau.')).toBeVisible();
  });
});
