import {render, waitFor} from '@testing-library/react';
import {Paths} from '@navigation';
import {environment} from '@transport';
import {appAddress} from '@__test_support/address';
import {FreshBrowser} from '@__test_support/freshBrowser';
import {pageAheadOfTime} from '@__test_support/pageAheadOfTime';
import {PageBuiltAheadOfTime} from '@__test_support/PageBuiltAheadOfTime';
import {TestApp} from '@__test_support/TestApp';
import {banners} from '@banners/__test_support/banners';
import {Room} from '../route';
import {chessBoard} from '../Chess/__test_support/chessBoard';
import {chessDashboard} from '../Chess/__test_support/chessDashboard';
import {friendsTab} from '../Chess/friends/__test_support/friendsTab';
import {followedPlayers} from '../Chess/lichess/__test_support/followedPlayers';
import {lichessGame} from '../Chess/lichess/__test_support/lichessGame';
import {listedGames} from '../Chess/lichess/__test_support/listedGames';
import {signIn} from '../Chess/lichess/__test_support/signIn';

const lichess = environment.lichessDomain;

const both = ['board:play', 'follow:read'];

const browserOf = (permissions: readonly string[]): FreshBrowser => {
  const browser = signIn.siteBrowser();
  signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_madeUp', permissions);
  return browser;
};

const opensAs = (permissions: readonly string[], at = friendsTab.address) =>
  signIn.gamesAt(at, signIn.asItIs, browserOf(permissions));

describe('the players someone follows on Lichess', () => {
  beforeEach(() => {
    listedGames.areAt(lichess, {});
    followedPlayers.areAround({});
  });

  test('should be on the Friends tab, in Lichess’s order', async () => {
    followedPlayers.areAt([followedPlayers.someone('marco_egret', 1611), followedPlayers.someone('Iris_Mori', 1498)]);
    opensAs(both, Paths.games);

    await friendsTab.opens('Friends');

    expect(await friendsTab.names()).toEqual(['marco_egret', 'Iris_Mori']);
    expect(appAddress.shown()).toBe(friendsTab.address);
    expect(await friendsTab.saysBeside('Iris_Mori', '1498')).toBeVisible();
  });

  describe('when someone else signs in after the player signs out', () => {
    const changesPlayers = async () => {
      const browser = browserOf(both);
      followedPlayers.areAt([followedPlayers.someone('marco_egret')]);
      signIn.gamesAt(friendsTab.address, signIn.asItIs, browser);
      await friendsTab.row('marco_egret');
      signIn.signsOutInAnotherTab({browser});
      await signIn.opener();
      const list = followedPlayers.areHeld();
      signIn.keptByAnotherTab({browser}, 'Grace', 'lio_another', both);
      await signIn.player('Grace');
      return {list, first: await list.next()};
    };

    test('should not be shown to them', async () => {
      await changesPlayers();

      expect(friendsTab.listIfAny()).toBeNull();
    });

    test('should be the ones they follow, asked for once', async () => {
      const {list, first} = await changesPlayers();

      first.lets(followedPlayers.linesOf([followedPlayers.someone('iris_mori')]));

      expect(await friendsTab.names()).toEqual(['iris_mori']);
      expect(list.asked()).toHaveLength(1);
    });
  });

  test('should be asked for once when their tab is opened by its link', async () => {
    const list = followedPlayers.areHeld();
    render(<TestApp at={friendsTab.address} page={browserOf(both).tab()}>
      <PageBuiltAheadOfTime><Room/></PageBuiltAheadOfTime>
    </TestApp>);

    await pageAheadOfTime.isTakenOver();

    const first = await list.next();
    expect(first.isDropped()).toBe(false);
    first.lets(followedPlayers.linesOf([followedPlayers.someone('marco_egret')]));
    expect(await friendsTab.names()).toEqual(['marco_egret']);
    expect(list.asked()).toHaveLength(1);
  });

  test('should not ask Lichess for the games the player has going', async () => {
    const asked = listedGames.areAt(lichess, {});
    followedPlayers.areAt([followedPlayers.someone('marco_egret')]);

    opensAs(both);

    await waitFor(async () => expect(await friendsTab.lastPlayed('marco_egret')).toBe('never with you'));
    expect(asked.map(({path}) => path)).not.toContain('/api/account/playing');
  });

  test('should not ask Lichess for the games the player has going when the page is reloaded', async () => {
    const asked = listedGames.areAt(lichess, {});
    followedPlayers.areAt([followedPlayers.someone('marco_egret')]);
    render(<TestApp at={friendsTab.address} page={browserOf(both).tab()}>
      <PageBuiltAheadOfTime><Room/></PageBuiltAheadOfTime>
    </TestApp>);

    await pageAheadOfTime.isTakenOver();

    await waitFor(async () => expect(await friendsTab.lastPlayed('marco_egret')).toBe('never with you'));
    expect(asked.map(({path}) => path)).not.toContain('/api/account/playing');
  });

  test('should be one part of the page, not two of one name', async () => {
    followedPlayers.areAt([followedPlayers.someone('marco_egret')]);
    opensAs(both);

    await friendsTab.list();

    expect(friendsTab.parts()).toHaveLength(1);
  });

  test('should say when one has no rapid games', async () => {
    followedPlayers.areAt([followedPlayers.someone('vera_petrov')]);

    opensAs(both);

    expect(await friendsTab.saysBeside('vera_petrov', 'no rapid games')).toBeVisible();
  });

  test('should say Lichess is being asked until it answers', async () => {
    const held = followedPlayers.areHeld();

    opensAs(both);

    await held.next();
    expect(await signIn.says('Asking Lichess who you follow.')).toBeVisible();
  });

  test('should say so when the player follows nobody', async () => {
    followedPlayers.areAt([]);

    opensAs(both);

    expect(await signIn.says('You follow nobody on Lichess yet. Follow a player there, and they are listed here.'))
      .toBeVisible();
  });

  test('should say Lichess is busy', async () => {
    followedPlayers.areRefused(429);

    opensAs(both);

    expect(await signIn.says(
      'Lichess is busy, so the players you follow are missing here. Reload the page in a minute to ask again.'
    )).toBeVisible();
  });

  test('should say Lichess did not answer', async () => {
    followedPlayers.areRefused(500);

    opensAs(both);

    expect(await signIn.says(
      'Lichess did not answer, so the players you follow are missing here. Reload the page in a minute to ask again.'
    )).toBeVisible();
  });

  test('should not be counted as a whole list when Lichess stops partway', async () => {
    followedPlayers.areCutShort(followedPlayers.manyOf(9));

    opensAs(both);

    expect(await signIn.says('Lichess stopped before the end of your list, so some players may be missing here. ' +
      'Reload the page in a minute to ask again.')).toBeVisible();
    expect(await signIn.says('Showing 1 to 8.')).toBeVisible();
  });

  test('should not be offered to someone signed out', async () => {
    signIn.gamesAt(friendsTab.address);

    expect(await chessDashboard.part('Play')).toBeVisible();
    expect(friendsTab.tabsIfAny()).toBeNull();
  });

  test('should mark Friends as the current tab while the player is on it', async () => {
    followedPlayers.areAt(followedPlayers.manyOf(9));
    opensAs(both);

    expect(await friendsTab.current()).toEqual(['Friends']);
  });

  test('should mark Games as the current tab when the player goes back to their games', async () => {
    followedPlayers.areAt(followedPlayers.manyOf(9));
    opensAs(both);

    await friendsTab.opens('Games');

    expect(await chessDashboard.part('Play')).toBeVisible();
    expect(await friendsTab.current()).toEqual(['Games']);
  });

  test('should open the list at its first page when the player presses Friends from a later one', async () => {
    followedPlayers.areAt(followedPlayers.manyOf(9));
    opensAs(both, `${friendsTab.address}&games-friends-page=2`);

    await friendsTab.opens('Friends');

    await waitFor(() => expect(appAddress.shown()).toBe(friendsTab.address));
  });

  test('should leave the plain address when the player goes back to their games', async () => {
    followedPlayers.areAt(followedPlayers.manyOf(9));
    opensAs(both, `${friendsTab.address}&games-friends-page=2`);

    await friendsTab.opens('Games');

    expect(await chessDashboard.part('Play')).toBeVisible();
    expect(appAddress.shown()).toBe(Paths.games);
  });
});

describe('the pages of the players someone follows', () => {
  beforeEach(() => {
    listedGames.areAt(lichess, {});
    followedPlayers.areAround({});
  });

  test('should show eight at a time, and the page in the address', async () => {
    followedPlayers.areAt(followedPlayers.manyOf(23));
    opensAs(both);
    expect(await signIn.says('Showing 1 to 8 of 23.')).toBeVisible();

    await friendsTab.turnsTo('Page 2');

    expect(await signIn.says('Showing 9 to 16 of 23.')).toBeVisible();
    expect(`${appAddress.shown()}${appAddress.fragment()}`).toBe(`${friendsTab.address}&games-friends-page=2`);
    expect(friendsTab.page('Page 2')).toHaveAttribute('aria-current', 'page');
  });

  test('should leave the number out of the address on the first page', async () => {
    followedPlayers.areAt(followedPlayers.manyOf(9));
    opensAs(both, `${friendsTab.address}&games-friends-page=2`);
    await friendsTab.list();

    await friendsTab.turnsTo('Previous');

    expect(appAddress.shown()).toBe(friendsTab.address);
  });

  test('should keep the keyboard on Next when there is no page after', async () => {
    followedPlayers.areAt(followedPlayers.manyOf(9));
    opensAs(both);
    await friendsTab.list();

    await friendsTab.turnsTo('Next');

    await waitFor(() => expect(friendsTab.page('Next')).toHaveAttribute('aria-disabled', 'true'));
    expect(friendsTab.page('Next')).toHaveFocus();
  });

  test('should show the last page when the address asks for one past it', async () => {
    followedPlayers.areAt(followedPlayers.manyOf(9));

    opensAs(both, `${friendsTab.address}&games-friends-page=7`);

    expect(await signIn.says('Showing 9 to 9 of 9.')).toBeVisible();
  });

  test('should go on past the last number shown', async () => {
    followedPlayers.areAt(followedPlayers.manyOf(400));
    opensAs(both, `${friendsTab.address}&games-friends-page=3`);
    await friendsTab.list();

    await friendsTab.turnsTo('Next');

    await waitFor(() => expect(appAddress.shown()).toBe(`${friendsTab.address}&games-friends-page=4`));
    expect(friendsTab.page('Page 5')).toBeVisible();
  });

  test('should not be there when one page holds them all', async () => {
    followedPlayers.areAt(followedPlayers.manyOf(8));

    opensAs(both);

    await friendsTab.list();
    expect(friendsTab.pagesIfAny()).toBeNull();
  });
});

describe('which of the players someone follows are around', () => {
  beforeEach(() => {
    listedGames.areAt(lichess, {});
    followedPlayers.playedAt({});
  });

  const inAMinute = 'Reload the page in a minute to ask again.';

  test('should be online for a friend who is there and not in a game', async () => {
    followedPlayers.areAt([followedPlayers.someone('Iris_Mori')]);
    followedPlayers.areAround({iris_mori: 'online'});

    opensAs(both);

    await waitFor(async () => expect(await friendsTab.now('Iris_Mori')).toBe('online'));
  });

  test('should be playing for a friend in a game', async () => {
    followedPlayers.areAt([followedPlayers.someone('marco_egret')]);
    followedPlayers.areAround({marco_egret: 'playing'});

    opensAs(both);

    await waitFor(async () => expect(await friendsTab.now('marco_egret')).toBe('playing'));
  });

  test('should be offline for a friend who is away', async () => {
    followedPlayers.areAt([followedPlayers.someone('vera_petrov')]);
    followedPlayers.areAround({});

    opensAs(both);

    await waitFor(async () => expect(await friendsTab.now('vera_petrov')).toBe('offline'));
  });

  test('should not be known of a friend Lichess leaves out', async () => {
    followedPlayers.areAt([followedPlayers.someone('marco_egret'), followedPlayers.someone('gone_away')]);
    followedPlayers.areAround({}, 'gone_away');

    opensAs(both);

    await waitFor(async () => expect(await friendsTab.now('gone_away')).toBe('not known'));
    expect(await friendsTab.now('marco_egret')).toBe('offline');
  });

  test('should be asked once for everyone on show', async () => {
    followedPlayers.areAt(followedPlayers.manyOf(9));
    const asked = followedPlayers.areAround({});

    opensAs(both);

    await waitFor(async () => expect(await friendsTab.lastPlayed('friend_8')).toBe('never with you'));
    expect(asked).toEqual([Array.from({length: 8}, (_, at) => `friend_${at + 1}`)]);
  });

  test('should show who is online while when they last played is still being asked', async () => {
    followedPlayers.areAt([followedPlayers.someone('marco_egret')]);
    followedPlayers.areAround({marco_egret: 'online'});
    const games = followedPlayers.gamesAreHeld();

    opensAs(both);

    await games.next();
    expect(await friendsTab.now('marco_egret')).toBe('online');
    expect(await friendsTab.lastPlayed('marco_egret')).toBe('');
  });

  test('should be asked afresh when the tab is opened again', async () => {
    followedPlayers.areAt([followedPlayers.someone('marco_egret')]);
    followedPlayers.areAround({marco_egret: 'online'});
    opensAs(both);
    await waitFor(async () => expect(await friendsTab.now('marco_egret')).toBe('online'));
    await friendsTab.opens('Games');
    followedPlayers.areAround({marco_egret: 'playing'});

    await friendsTab.opens('Friends');

    await waitFor(async () => expect(await friendsTab.now('marco_egret')).toBe('playing'));
  });

  test('should stay as it was on a page the player turns back to', async () => {
    followedPlayers.areAt(followedPlayers.manyOf(9));
    const asked = followedPlayers.areAround({});
    opensAs(both);
    await waitFor(async () => expect(await friendsTab.now('friend_1')).toBe('offline'));
    await friendsTab.turnsTo('Next');
    await waitFor(async () => expect(await friendsTab.now('friend_9')).toBe('offline'));

    await friendsTab.turnsTo('Previous');

    expect(await friendsTab.now('friend_1')).toBe('offline');
    await waitFor(async () => expect(await friendsTab.lastPlayed('friend_8')).toBe('never with you'));
    expect(asked).toHaveLength(2);
  });

  test('should say why it may be missing when Lichess did not answer, and go on to when they last played', async () => {
    followedPlayers.areAt([followedPlayers.someone('marco_egret')]);
    followedPlayers.areNotSeen(500);
    followedPlayers.playedAt({marco_egret: Date.now()});

    opensAs(both);

    await waitFor(async () => expect(await friendsTab.lastPlayed('marco_egret')).toBe('today'));
    expect(await friendsTab.now('marco_egret')).toBe('not known');
    expect(await signIn.says(`Lichess did not answer, so who is online may be missing here. ${inAMinute}`))
      .toBeVisible();
  });

  test('should say Lichess sent something unreadable when who is online could not be read', async () => {
    followedPlayers.areAt([followedPlayers.someone('marco_egret')]);
    followedPlayers.areSeenUnreadably();
    followedPlayers.playedAt({marco_egret: Date.now()});

    opensAs(both);

    await waitFor(async () => expect(await friendsTab.lastPlayed('marco_egret')).toBe('today'));
    expect(await signIn.says(`Lichess sent something unreadable, so who is online may be missing here. ${inAMinute}`))
      .toBeVisible();
  });

  test('should say Lichess sent something unreadable when who is online came back as a page', async () => {
    followedPlayers.areAt([followedPlayers.someone('marco_egret')]);
    followedPlayers.areSeenAsAPage();
    followedPlayers.playedAt({marco_egret: Date.now()});

    opensAs(both);

    await waitFor(async () => expect(await friendsTab.lastPlayed('marco_egret')).toBe('today'));
    expect(await signIn.says(`Lichess sent something unreadable, so who is online may be missing here. ${inAMinute}`))
      .toBeVisible();
  });

  test('should say both may be missing when Lichess is busy', async () => {
    followedPlayers.areAt([followedPlayers.someone('marco_egret')]);
    followedPlayers.areNotSeen(429);

    opensAs(both);

    expect(await signIn.says(
      `Lichess is busy, so who is online and when you last played may be missing here. ${inAMinute}`
    )).toBeVisible();
  });

  test('should give the later reason when Lichess did not answer when they last played, then was busy', async () => {
    followedPlayers.areAt(followedPlayers.manyOf(9));
    followedPlayers.areAround({});
    followedPlayers.gamesRefused(500);
    opensAs(both);
    expect(await signIn.says(`Lichess did not answer, so when you last played may be missing here. ${inAMinute}`))
      .toBeVisible();
    followedPlayers.areNotSeen(429);

    await friendsTab.turnsTo('Next');

    expect(await signIn.says(
      `Lichess is busy, so who is online and when you last played may be missing here. ${inAMinute}`
    )).toBeVisible();
  });

  test('should give the later reason when Lichess was silent and then busy', async () => {
    followedPlayers.areAt([followedPlayers.someone('marco_egret')]);
    followedPlayers.areNotSeen(500);
    followedPlayers.gamesRefused(429);

    opensAs(both);

    expect(await signIn.says(
      `Lichess is busy, so who is online and when you last played may be missing here. ${inAMinute}`
    )).toBeVisible();
  });
});

describe('when someone last played a player they follow', () => {
  beforeEach(() => {
    listedGames.areAt(lichess, {});
    followedPlayers.areAround({});
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  test('should be said once Lichess has answered', async () => {
    followedPlayers.areAt([followedPlayers.someone('marco_egret'), followedPlayers.someone('iris_mori')]);
    followedPlayers.playedAt({marco_egret: Date.now()});

    opensAs(both);

    await waitFor(async () => expect(await friendsTab.lastPlayed('marco_egret')).toBe('today'));
    await waitFor(async () => expect(await friendsTab.lastPlayed('iris_mori')).toBe('never with you'));
  });

  test('should be asked only about the players on show', async () => {
    followedPlayers.areAt(followedPlayers.manyOf(9));
    const asked = followedPlayers.playedAt({});

    opensAs(both);

    await waitFor(async () => expect(await friendsTab.lastPlayed('friend_8')).toBe('never with you'));
    expect(asked).not.toContain('friend_9');
  });

  test('should be kept while the player looks at their games', async () => {
    followedPlayers.areAt([followedPlayers.someone('marco_egret')]);
    const asked = followedPlayers.playedAt({marco_egret: Date.now()});
    opensAs(both);
    await waitFor(async () => expect(await friendsTab.lastPlayed('marco_egret')).toBe('today'));
    await friendsTab.opens('Games');

    await friendsTab.opens('Friends');

    expect(await friendsTab.lastPlayed('marco_egret')).toBe('today');
    expect(asked).toEqual(['marco_egret']);
  });

  test('should be counted from the day the list is looked at', async () => {
    vi.setSystemTime(new Date(2026, 11, 19, 23, 59));
    followedPlayers.areAt([followedPlayers.someone('marco_egret')]);
    followedPlayers.playedAt({marco_egret: Date.now()});
    opensAs(both);
    await waitFor(async () => expect(await friendsTab.lastPlayed('marco_egret')).toBe('today'));
    await friendsTab.opens('Games');
    vi.setSystemTime(new Date(2026, 11, 20, 0, 1));

    await friendsTab.opens('Friends');

    expect(await friendsTab.lastPlayed('marco_egret')).toBe('yesterday');
  });

  test('should not be asked about the next player when Lichess is busy', async () => {
    followedPlayers.areAt([followedPlayers.someone('marco_egret'), followedPlayers.someone('iris_mori')]);
    const asked = followedPlayers.gamesRefused(429);

    opensAs(both);

    await waitFor(async () => expect(await friendsTab.lastPlayed('iris_mori')).toBe('not known'));
    expect(asked).toEqual(['marco_egret']);
  });

  test('should say why it may be missing when Lichess is busy', async () => {
    followedPlayers.areAt([followedPlayers.someone('marco_egret')]);
    followedPlayers.gamesRefused(429);

    opensAs(both);

    expect(await signIn.says(
      'Lichess is busy, so when you last played may be missing here. Reload the page in a minute to ask again.'
    )).toBeVisible();
  });

  test('should say why it may be missing when Lichess did not answer', async () => {
    followedPlayers.areAt([followedPlayers.someone('marco_egret')]);
    followedPlayers.gamesRefused(500);

    opensAs(both);

    expect(await signIn.says(
      'Lichess did not answer, so when you last played may be missing here. Reload the page in a minute to ask again.'
    )).toBeVisible();
  });

  test('should be asked again when the player signs back in after the sign-in ended', async () => {
    followedPlayers.areAt([followedPlayers.someone('marco_egret')]);
    followedPlayers.gamesRefused(401);
    const visit = opensAs(both);
    expect(await signIn.says('Your Lichess sign-in has ended. Sign in again.')).toBeVisible();
    followedPlayers.playedAt({marco_egret: Date.now()});

    signIn.keptByAnotherTab(visit, 'Ryan_D', 'lio_newer', both);

    await waitFor(async () => expect(await friendsTab.lastPlayed('marco_egret')).toBe('today'));
  });

  test('should leave the word to a list that was cut short', async () => {
    followedPlayers.areCutShort([followedPlayers.someone('marco_egret')]);
    followedPlayers.gamesRefused(429);

    opensAs(both);

    await waitFor(async () => expect(await friendsTab.lastPlayed('marco_egret')).toBe('not known'));
    expect(await signIn.says('Lichess stopped before the end of your list, so some players may be missing here. ' +
      'Reload the page in a minute to ask again.')).toBeVisible();
    expect(signIn.saysIfAny(
      'Lichess is busy, so when you last played may be missing here. Reload the page in a minute to ask again.'
    )).toBeNull();
  });
});

describe('the players someone follows, on a phone', () => {
  beforeEach(() => {
    listedGames.areAt(lichess, {});
    followedPlayers.areAround({iris_mori: 'online'});
    followedPlayers.areAt([followedPlayers.someone('iris_mori', 1498)]);
  });

  const opensOnAPhone = () => signIn.gamesAt(friendsTab.address, signIn.onAPhone, browserOf(both));

  const missing = 'Lichess is busy, so when you last played may be missing here. ' +
    'Reload the page in a minute to ask again.';

  test('should each have what they are doing now and a way to challenge them, and no more', async () => {
    opensOnAPhone();

    expect(await friendsTab.challengeLink('iris_mori')).toBeVisible();
    await waitFor(async () => expect(await friendsTab.now('iris_mori')).toBe('online'));
    expect(await friendsTab.columns()).toEqual(['player', 'now', 'what you can do']);
  });

  test('should show eight at a time, each with what they are doing now and a way to challenge them', async () => {
    const eight = Array.from({length: 8}, (_, at) => `friend_${at + 1}`);
    followedPlayers.areAt(followedPlayers.manyOf(23));
    opensOnAPhone();

    expect(await friendsTab.names()).toEqual(eight);
    expect(await friendsTab.challengeLinks()).toEqual(eight.map(name => `Challenge ${name}`));
    await waitFor(async () => expect(await Promise.all(eight.map(friendsTab.now))).toEqual(eight.map(() => 'offline')));
  });

  test('should be asked about their last game only once the window is wide enough to show it', async () => {
    const asked = followedPlayers.playedAt({});
    const {page} = opensOnAPhone();
    await waitFor(async () => expect(await friendsTab.now('iris_mori')).toBe('online'));
    expect(asked).toEqual([]);

    page.turnsInto('desktop');

    await waitFor(async () => expect(await friendsTab.lastPlayed('iris_mori')).toBe('never with you'));
    expect(asked).toEqual(['iris_mori']);
  });

  test('should say nothing of an answer missing from a column the phone leaves off', async () => {
    followedPlayers.gamesRefused(429);
    const {page} = opensAs(both);
    await signIn.says(missing);

    page.turnsInto('phone');

    await waitFor(() => expect(signIn.saysIfAny(missing)).toBeNull());
  });

  test('should put a player who turns the page at the top of the list', async () => {
    followedPlayers.areAt(followedPlayers.manyOf(9));
    followedPlayers.areAround({});
    opensOnAPhone();
    await friendsTab.list();

    await friendsTab.turnsTo('Next');

    expect(await signIn.says('Showing 9 to 9 of 9.')).toBeVisible();
    await waitFor(async () => expect(await friendsTab.landing()).toHaveFocus());
  });

  test('should still say who is online may be missing', async () => {
    followedPlayers.areNotSeen(429);
    opensOnAPhone();

    expect(await signIn.says('Lichess is busy, so who is online may be missing here. ' +
      'Reload the page in a minute to ask again.')).toBeVisible();
  });
});

describe('leaving the players someone follows before Lichess has answered', () => {
  beforeEach(() => {
    listedGames.areAt(lichess, {});
    followedPlayers.areAround({});
  });

  test('should drop the question about a player when the page turns', async () => {
    followedPlayers.areAt(followedPlayers.manyOf(9));
    const games = followedPlayers.gamesAreHeld();
    opensAs(both);
    const first = await games.next();

    await friendsTab.turnsTo('Next');

    expect((await games.next(2)).friend).toBe('friend_9');
    expect(first.isDropped()).toBe(true);
  });

  test('should let a move through when a game opens, and ask for the list again after', async () => {
    const held = followedPlayers.areHeld();
    const streams = lichessGame.streamsAt(lichess);
    const moves = lichessGame.movesAt(lichess);
    signIn.gamesAfter(Paths.home, `${Paths.games}?games-board=Xe0KZgVJ#chess-game`, browserOf(both));
    (await streams.live()).sends(lichessGame.full(''));
    await chessBoard.followFromTheMenu('Back to the dashboard');
    await friendsTab.opens('Friends');
    const list = await held.next(3);

    await appAddress.back();
    await appAddress.back();
    (await streams.opens(2)).sends(lichessGame.full(''));
    await chessBoard.whitePlays();

    expect(await moves.sentInAll(1)).toEqual(['e2e4']);
    expect(list.isDropped()).toBe(true);
    await moves.takes();
    await appAddress.forward();
    await appAddress.forward();
    (await held.next(6)).lets(followedPlayers.linesOf([followedPlayers.someone('marco_egret')]));
    expect(await friendsTab.names()).toEqual(['marco_egret']);
  });
});

describe('asking Lichess for leave to read who a player follows', () => {
  beforeEach(() => {
    listedGames.areAt(lichess, {});
    followedPlayers.areAround({});
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  const onlyTheGames = ['board:play'];

  const leavesToApprove = async (keep = true) => {
    const browser = signIn.siteBrowser();
    if (keep) signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_before', onlyTheGames);
    const visit = signIn.gamesAt(friendsTab.address, signIn.asItIs, browser);
    await friendsTab.asksLichess();
    await waitFor(() => expect(visit.leftFor()).toHaveLength(1));
    visit.closes();
    return {address: new URL(visit.leftFor()[0]), browser, page: visit.page};
  };

  test('should wait for the player to press', async () => {
    const {leftFor} = opensAs(onlyTheGames);

    expect(await friendsTab.approval()).toBeVisible();
    expect(leftFor()).toEqual([]);
    expect(friendsTab.listIfAny()).toBeNull();
  });

  test('should ask Lichess for the player who is signed in here', async () => {
    const {address} = await leavesToApprove();

    expect(address.searchParams.get('username')).toBe('Ryan_D');
  });

  test('should come back to the list, still kept on this computer', async () => {
    signIn.answers();
    signIn.accessTaken();
    followedPlayers.areAt([followedPlayers.someone('marco_egret')]);

    const {closes, visitsInANewTab} = signIn.comesBack(await leavesToApprove(), {code: 'given'});

    expect(await friendsTab.names()).toEqual(['marco_egret']);
    expect(appAddress.shown()).toBe(friendsTab.address);
    closes();
    visitsInANewTab(friendsTab.address);
    expect(await friendsTab.names()).toEqual(['marco_egret']);
  });

  test('should leave the player signed in and say nothing when they decline', async () => {
    signIn.comesBack(await leavesToApprove(), {error: 'access_denied'});

    expect(await friendsTab.approval()).toBeVisible();
    expect(await signIn.player('Ryan_D')).toBeVisible();
    expect(signIn.saysIfAny('You said no on Lichess, so you are still signed out.')).toBeNull();
  });

  test('should say they are signed out when they decline after the sign-in ended', async () => {
    const left = await leavesToApprove();
    signIn.signsOutInAnotherTab(left);

    signIn.comesBack(left, {error: 'access_denied'});

    expect(await signIn.says('You said no on Lichess, so you are still signed out.')).toBeVisible();
  });

  test('should say they are signed out when Lichess is busy after the sign-in ended', async () => {
    signIn.answersWith(429);
    const left = await leavesToApprove();
    signIn.signsOutInAnotherTab(left);

    signIn.comesBack(left, {code: 'given'});

    expect(await signIn.says('Lichess is busy, so you are still signed out. Try again in a minute.')).toBeVisible();
  });

  test('should say the browser does not let this site sign them in when nobody is signed in any more', async () => {
    signIn.answers();
    signIn.accessTaken();
    const left = await leavesToApprove();

    signIn.comesBack(left, {code: 'given'}, signIn.keepsOnlyForTheTab);

    expect(await signIn.says('This browser does not let this site keep your sign-in, so it cannot sign you in.'))
      .toBeVisible();
  });

  test('should not ask again while Lichess is being told yes', async () => {
    const {lets} = signIn.holdsItsAnswer();
    signIn.accessTaken();
    followedPlayers.areAt([followedPlayers.someone('marco_egret')]);
    signIn.comesBack(await leavesToApprove(), {code: 'given'});

    expect(await signIn.says('Asking Lichess who you follow.')).toBeVisible();
    expect(friendsTab.approvalIfAny()).toBeNull();
    lets.answer();
    expect(await friendsTab.names()).toEqual(['marco_egret']);
  });

  test('should not ask again when another tab keeps a game while Lichess is being told yes', async () => {
    const {lets} = signIn.holdsItsAnswer();
    signIn.accessTaken();
    followedPlayers.areAt([followedPlayers.someone('marco_egret')]);
    const left = await leavesToApprove();
    signIn.comesBack(left, {code: 'given'});
    await signIn.says('Asking Lichess who you follow.');

    left.browser.tab().localStorage.setItem('chess-games', '[]');
    await friendsTab.opens('Games');
    await friendsTab.opens('Friends');

    expect(await signIn.says('Asking Lichess who you follow.')).toBeVisible();
    expect(friendsTab.approvalIfAny()).toBeNull();
    lets.answer();
    expect(await friendsTab.names()).toEqual(['marco_egret']);
  });

  test('should say the approval did not come, and leave the player signed in', async () => {
    signIn.answersWith(429);

    signIn.comesBack(await leavesToApprove(), {code: 'given'});

    expect(await signIn.says('Lichess is busy, so it has not approved this yet. Try again in a minute.')).toBeVisible();
    expect(await signIn.player('Ryan_D')).toBeVisible();
  });

  test('should not be given by another player, who is signed out again', async () => {
    const taken = signIn.accessTaken();
    signIn.answers('Grace');

    const {closes, visitsInANewTab} = signIn.comesBack(await leavesToApprove(), {code: 'given'});

    expect(await signIn.says('You approved this on Lichess as another player, so nothing has changed here. ' +
      'Try again with the account you use here.')).toBeVisible();
    expect(await signIn.player('Ryan_D')).toBeVisible();
    expect(await friendsTab.approval()).toBeVisible();
    expect(taken).toEqual(['Bearer lio_madeUp']);
    closes();
    visitsInANewTab(friendsTab.address);
    expect(await signIn.player('Ryan_D')).toBeVisible();
  });

  test('should keep nothing of the answer when the player signs out before it comes', async () => {
    const {lets} = signIn.holdsItsAnswer();
    const taken = signIn.accessTaken();
    const left = await leavesToApprove();
    const {closes, visitsAgain} = signIn.comesBack(left, {code: 'given'});
    await signIn.says('Asking Lichess who you follow.');
    await signIn.opensTheAccount();
    await signIn.signsOut();

    lets.answer();

    await waitFor(() => expect(taken).toEqual(['Bearer lio_before', 'Bearer lio_madeUp']));
    expect(await signIn.opener()).toBeVisible();
    expect(banners.panel()).toBeNull();
    closes();
    visitsAgain(Paths.games);
    expect(await signIn.opener()).toBeVisible();
  });

  const waitsForTheAnswer = async () => {
    const {lets} = signIn.holdsItsAnswer();
    const taken = signIn.accessTaken();
    const left = await leavesToApprove();
    const visit = signIn.comesBack(left, {code: 'given'});
    await signIn.says('Asking Lichess who you follow.');
    return {lets, taken, left, visit};
  };

  test('should be signed out at once when another tab signs out before Lichess answers', async () => {
    const {left} = await waitsForTheAnswer();

    signIn.signsOutInAnotherTab(left);

    expect(await signIn.opener()).toBeVisible();
  });

  test('should give the answer back and say nothing when another tab signed out before it came', async () => {
    const {lets, taken, left} = await waitsForTheAnswer();
    signIn.signsOutInAnotherTab(left);
    await signIn.opener();

    lets.answer();

    await waitFor(() => expect(taken).toEqual(['Bearer lio_madeUp']));
    expect(await signIn.opener()).toBeVisible();
    expect(banners.panel()).toBeNull();
  });

  test('should still be signed out after a reload when another tab signed out before the answer', async () => {
    const {lets, taken, left, visit} = await waitsForTheAnswer();
    signIn.signsOutInAnotherTab(left);
    lets.answer();
    await waitFor(() => expect(taken).toHaveLength(1));

    visit.closes();
    visit.visitsAgain(Paths.games);

    expect(await signIn.opener()).toBeVisible();
  });

  test('should give the answer back when another tab signed out while the player was on another page', async () => {
    const {lets, taken, left} = await waitsForTheAnswer();
    await signIn.goesTo('Home');
    signIn.signsOutInAnotherTab(left);

    lets.answer();

    await waitFor(() => expect(taken).toEqual(['Bearer lio_madeUp']));
    await signIn.goesTo('Games');
    expect(await signIn.opener()).toBeVisible();
  });

  const goesHomeAndBack = async (): Promise<void> => {
    await signIn.goesTo('Home');
    await signIn.goesTo('Games');
    await signIn.opener();
  };

  test('should say Lichess is busy when the sign-in ran out while Lichess was answering', async () => {
    const {lets} = await waitsForTheAnswer();
    vi.setSystemTime(Date.now() + 2 * 60 * 60 * 1000);

    lets.beBusy();

    expect(await signIn.says('Lichess is busy, so you are still signed out. Try again in a minute.')).toBeVisible();
  });

  test('should say nothing when Lichess is busy after the player signed out', async () => {
    const {lets} = await waitsForTheAnswer();
    await signIn.opensTheAccount();
    await signIn.signsOut();

    lets.beBusy();
    await goesHomeAndBack();

    expect(banners.panel()).toBeNull();
  });

  test('should say nothing when Lichess does not answer after the player signed out', async () => {
    const {lets} = await waitsForTheAnswer();
    await signIn.opensTheAccount();
    await signIn.signsOut();

    lets.beOutOfReach();
    await goesHomeAndBack();

    expect(banners.panel()).toBeNull();
  });

  test('should say nothing when Lichess refuses after another tab signed out', async () => {
    const {lets, left} = await waitsForTheAnswer();
    signIn.signsOutInAnotherTab(left);
    await signIn.opener();

    lets.refuse();
    await goesHomeAndBack();

    expect(banners.panel()).toBeNull();
  });

  test('should say it is signing in when Lichess ends the old sign-in before it answers', async () => {
    const {lets} = await waitsForTheAnswer();
    listedGames.areRefusedAt(lichess, 401);
    followedPlayers.areAt([]);

    await friendsTab.opens('Games');

    expect(await signIn.says('Signing in…')).toBeVisible();
    expect(signIn.openerIfAny()).toBeNull();
    listedGames.areAt(lichess, {});
    lets.answer();
    expect(await signIn.player('Ryan_D')).toBeVisible();
  });

  test('should sign in whoever approved when another tab signed out during the trip', async () => {
    signIn.answers('Grace');
    followedPlayers.areAt([followedPlayers.someone('marco_egret')]);
    const left = await leavesToApprove();
    signIn.signsOutInAnotherTab(left);

    signIn.comesBack(left, {code: 'given'});

    expect(await signIn.player('Grace')).toBeVisible();
  });

  test('should say the browser has no room for the approval, and keep the sign-in before it', async () => {
    const taken = signIn.accessTaken();
    signIn.answers();
    const left = await leavesToApprove();
    left.browser.fillsUp();

    signIn.comesBack(left, {code: 'given'});

    expect(await signIn.says('This browser has no more room to keep the approval. Remove a game and try again.'))
      .toBeVisible();
    expect(await signIn.player('Ryan_D')).toBeVisible();
    expect(taken).toEqual(['Bearer lio_madeUp']);
  });

  test('should be asked again when Lichess says it has no leave', async () => {
    followedPlayers.areRefused(403);

    opensAs(both);

    expect(await friendsTab.approval()).toBeVisible();
  });
});
