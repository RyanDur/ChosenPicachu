import {render, waitFor} from '@testing-library/react';
import {Paths} from '@navigation';
import {timeLengths} from '@components/dates';
import {environment} from '@transport';
import {appAddress} from '@__test_support/appAddress';
import {FreshBrowser} from '@__test_support/freshBrowser';
import {pageTakeover} from '@__test_support/pageTakeover';
import {PrerenderedPage} from '@__test_support/PrerenderedPage';
import {TestApp} from '@__test_support/TestApp';
import type {PageTime} from '@page/pageTime';
import {readerTime} from '@page/pageTime/__test_support';
import {banners} from '@banners/Banners/__test_support/banners';
import {followedPlayers, lichessGame, lichessSignIn, listedGames, playersAccess} from '@components/lichess/__test_support';
import {Room} from '../../../../route';
import {chessGame} from '../../../ChessGame/__test_support/chessGame';
import {gameMenu} from '../../../gameMenu/GameMenu/__test_support/gameMenu';
import {chessDashboard} from '../../../ChessClub/ChessDashboard/__test_support/chessDashboard';
import {friends} from '../__test_support/friends';
import {playersTime} from '../../../__test_support/playersTime';
import {signIn} from '../../../seat/__test_support/signIn';
import {playerSeat} from '../../../seat/PlayerSeat/__test_support/playerSeat';

const lichess = environment.lichessDomain;

const both = ['board:play', 'follow:read'];

const browserOf = (permissions: readonly string[]): FreshBrowser => {
  const browser = signIn.siteBrowser();
  signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_madeUp', permissions);
  return browser;
};

const opensAs = (permissions: readonly string[], at = friends.address, time?: PageTime) =>
  signIn.gamesAt(at, signIn.asItIs, browserOf(permissions), time);

describe('the players someone follows on Lichess', () => {
  beforeEach(() => {
    listedGames.areAt(lichess, {});
    followedPlayers.areAround({});
  });

  test('should be on the Friends tab, in Lichess’s order', async () => {
    followedPlayers.areAt([followedPlayers.someone('marco_egret', 1611), followedPlayers.someone('Iris_Mori', 1498)]);
    opensAs(both, Paths.games);

    await friends.opens('Friends');

    expect(await friends.names()).toEqual(['marco_egret', 'Iris_Mori']);
    expect(appAddress.shown()).toBe(friends.address);
    expect(await friends.saysBeside('Iris_Mori', '1498')).toBeVisible();
  });

  test('should be the new player’s when someone else takes the seat', async () => {
    const browser = browserOf(both);
    followedPlayers.areAt([followedPlayers.someone('marco_egret')]);
    signIn.gamesAt(friends.address, signIn.asItIs, browser);
    await friends.row('marco_egret');
    const tokens = followedPlayers.areAt([followedPlayers.someone('iris_mori')]);

    signIn.keptByAnotherTab({browser}, 'Grace', 'lio_another', both);
    await signIn.player('Grace');

    await waitFor(async () => expect(await friends.names()).toEqual(['iris_mori']));
    expect(tokens).toEqual(['Bearer lio_another']);
  });

  describe('when someone else signs in after the player signs out', () => {
    const changesPlayers = async () => {
      const browser = browserOf(both);
      followedPlayers.areAt([followedPlayers.someone('marco_egret')]);
      signIn.gamesAt(friends.address, signIn.asItIs, browser);
      await friends.row('marco_egret');
      signIn.signsOutInAnotherTab({browser});
      await signIn.opener();
      const list = followedPlayers.areHeld();
      signIn.keptByAnotherTab({browser}, 'Grace', 'lio_another', both);
      await signIn.player('Grace');
      return {list, first: await list.next()};
    };

    test('should not be shown to them', async () => {
      await changesPlayers();

      expect(friends.listIfAny()).toBeNull();
    });

    test('should be the ones they follow, asked for once', async () => {
      const {list, first} = await changesPlayers();

      first.lets(followedPlayers.linesOf([followedPlayers.someone('iris_mori')]));

      expect(await friends.names()).toEqual(['iris_mori']);
      expect(list.asked()).toHaveLength(1);
    });
  });

  test('should be asked for once when their tab is opened by its link', async () => {
    const list = followedPlayers.areHeld();
    render(<TestApp at={friends.address} page={browserOf(both).tab()}>
      <PrerenderedPage><Room/></PrerenderedPage>
    </TestApp>);

    await pageTakeover.happens();

    const first = await list.next();
    expect(first.isDropped()).toBe(false);
    first.lets(followedPlayers.linesOf([followedPlayers.someone('marco_egret')]));
    expect(await friends.names()).toEqual(['marco_egret']);
    expect(list.asked()).toHaveLength(1);
  });

  test('should not ask Lichess for the games the player has going', async () => {
    const asked = listedGames.areAt(lichess, {});
    followedPlayers.areAt([followedPlayers.someone('marco_egret')]);

    opensAs(both);

    await waitFor(async () => expect(await friends.lastPlayed('marco_egret')).toBe('never with you'));
    expect(asked.map(({path}) => path)).not.toContain('/api/account/playing');
  });

  test('should not ask Lichess for the games the player has going when the page is reloaded', async () => {
    const asked = listedGames.areAt(lichess, {});
    followedPlayers.areAt([followedPlayers.someone('marco_egret')]);
    render(<TestApp at={friends.address} page={browserOf(both).tab()}>
      <PrerenderedPage><Room/></PrerenderedPage>
    </TestApp>);

    await pageTakeover.happens();

    await waitFor(async () => expect(await friends.lastPlayed('marco_egret')).toBe('never with you'));
    expect(asked.map(({path}) => path)).not.toContain('/api/account/playing');
  });

  test('should be one part of the page, not two of one name', async () => {
    followedPlayers.areAt([followedPlayers.someone('marco_egret')]);
    opensAs(both);

    await friends.list();

    expect(friends.parts()).toHaveLength(1);
  });

  test('should say when one has no rapid games', async () => {
    followedPlayers.areAt([followedPlayers.someone('vera_petrov')]);

    opensAs(both);

    expect(await friends.saysBeside('vera_petrov', 'no rapid games')).toBeVisible();
  });

  test('should say Lichess is being asked until it answers', async () => {
    const held = followedPlayers.areHeld();

    opensAs(both);

    await held.next();
    expect(await friends.announces('Asking Lichess who you follow.')).toBeVisible();
  });

  test('should say so when the player follows nobody', async () => {
    followedPlayers.areAt([]);

    opensAs(both);

    expect(await friends.announces('You follow nobody on Lichess yet. Follow a player there, and they are listed here.'))
      .toBeVisible();
  });

  test('should say Lichess is busy', async () => {
    followedPlayers.areRefused(429);

    opensAs(both);

    expect(await friends.announces(
      'Lichess is busy, so the players you follow are missing here. Reload the page in a minute to ask again.'
    )).toBeVisible();
  });

  test('should say Lichess is being asked again when the tab is opened after it did not answer', async () => {
    followedPlayers.areRefused(500);
    opensAs(both);
    await friends.announces('Lichess did not answer, so the players you follow are missing here. ' +
      'Reload the page in a minute to ask again.');
    await friends.opens('Games');
    followedPlayers.areHeld();

    await friends.opens('Friends');

    expect(await friends.announces('Asking Lichess who you follow.')).toBeVisible();
  });

  test('should say Lichess did not answer', async () => {
    followedPlayers.areRefused(500);

    opensAs(both);

    expect(await friends.announces(
      'Lichess did not answer, so the players you follow are missing here. Reload the page in a minute to ask again.'
    )).toBeVisible();
  });

  test('should not be counted as a whole list when Lichess stops partway', async () => {
    followedPlayers.areCutShort(followedPlayers.manyOf(9));

    opensAs(both);

    expect(await friends.announces('Lichess stopped before the end of your list, so some players may be missing here. ' +
      'Reload the page in a minute to ask again.')).toBeVisible();
    expect(await friends.announces('Showing 1 to 8.')).toBeVisible();
  });

  test('should not be offered to someone signed out', async () => {
    signIn.gamesAt(friends.address);

    expect(await chessDashboard.part('Play')).toBeVisible();
    expect(friends.tabsIfAny()).toBeNull();
  });

  test('should mark Friends as the current tab while the player is on it', async () => {
    followedPlayers.areAt(followedPlayers.manyOf(9));
    opensAs(both);

    expect(await friends.current()).toEqual(['Friends']);
  });

  test('should mark Games as the current tab when the player goes back to their games', async () => {
    followedPlayers.areAt(followedPlayers.manyOf(9));
    opensAs(both);

    await friends.opens('Games');

    expect(await chessDashboard.part('Play')).toBeVisible();
    expect(await friends.current()).toEqual(['Games']);
  });

  test('should open the list at its first page when the player presses Friends from a later one', async () => {
    followedPlayers.areAt(followedPlayers.manyOf(9));
    opensAs(both, `${friends.address}&games-friends-page=2`);

    await friends.opens('Friends');

    await waitFor(() => expect(appAddress.shown()).toBe(friends.address));
  });

  test('should leave the plain address when the player goes back to their games', async () => {
    followedPlayers.areAt(followedPlayers.manyOf(9));
    opensAs(both, `${friends.address}&games-friends-page=2`);

    await friends.opens('Games');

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
    expect(await friends.announces('Showing 1 to 8 of 23.')).toBeVisible();

    await friends.turnsTo('Page 2');

    expect(await friends.announces('Showing 9 to 16 of 23.')).toBeVisible();
    expect(`${appAddress.shown()}${appAddress.fragment()}`).toBe(`${friends.address}&games-friends-page=2`);
    expect(friends.page('Page 2')).toHaveAttribute('aria-current', 'page');
  });

  test('should leave the number out of the address on the first page', async () => {
    followedPlayers.areAt(followedPlayers.manyOf(9));
    opensAs(both, `${friends.address}&games-friends-page=2`);
    await friends.list();

    await friends.turnsTo('Previous');

    expect(appAddress.shown()).toBe(friends.address);
  });

  test('should keep the keyboard on Next when there is no page after', async () => {
    followedPlayers.areAt(followedPlayers.manyOf(9));
    opensAs(both);
    await friends.list();

    await friends.turnsTo('Next');

    await waitFor(() => expect(friends.page('Next')).toHaveAttribute('aria-disabled', 'true'));
    expect(friends.page('Next')).toHaveFocus();
  });

  test('should show the last page when the address asks for one past it', async () => {
    followedPlayers.areAt(followedPlayers.manyOf(9));

    opensAs(both, `${friends.address}&games-friends-page=7`);

    expect(await friends.announces('Showing 9 to 9 of 9.')).toBeVisible();
  });

  test('should go on past the last number shown', async () => {
    followedPlayers.areAt(followedPlayers.manyOf(400));
    opensAs(both, `${friends.address}&games-friends-page=3`);
    await friends.list();

    await friends.turnsTo('Next');

    await waitFor(() => expect(appAddress.shown()).toBe(`${friends.address}&games-friends-page=4`));
    expect(friends.page('Page 5')).toBeVisible();
  });

  test('should not be there when one page holds them all', async () => {
    followedPlayers.areAt(followedPlayers.manyOf(8));

    opensAs(both);

    await friends.list();
    expect(friends.pagesIfAny()).toBeNull();
  });
});

describe('which of the players someone follows are around', () => {
  beforeEach(() => {
    listedGames.areAt(lichess, {});
    followedPlayers.playedAt({});
  });

  const reloadWords = 'Reload the page in a minute to ask again.';

  test('should be online for a friend who is there and not in a game', async () => {
    followedPlayers.areAt([followedPlayers.someone('Iris_Mori')]);
    followedPlayers.areAround({iris_mori: 'online'});

    opensAs(both);

    await waitFor(async () => expect(await friends.now('Iris_Mori')).toBe('online'));
  });

  test('should be playing for a friend in a game', async () => {
    followedPlayers.areAt([followedPlayers.someone('marco_egret')]);
    followedPlayers.areAround({marco_egret: 'playing'});

    opensAs(both);

    await waitFor(async () => expect(await friends.now('marco_egret')).toBe('playing'));
  });

  test('should be offline for a friend who is away', async () => {
    followedPlayers.areAt([followedPlayers.someone('vera_petrov')]);
    followedPlayers.areAround({});

    opensAs(both);

    await waitFor(async () => expect(await friends.now('vera_petrov')).toBe('offline'));
  });

  test('should not be known of a friend Lichess leaves out', async () => {
    followedPlayers.areAt([followedPlayers.someone('marco_egret'), followedPlayers.someone('gone_away')]);
    followedPlayers.areAround({}, 'gone_away');

    opensAs(both);

    await waitFor(async () => expect(await friends.now('gone_away')).toBe('not known'));
    expect(await friends.now('marco_egret')).toBe('offline');
  });

  test('should be asked once for everyone on show', async () => {
    followedPlayers.areAt(followedPlayers.manyOf(9));
    const asked = followedPlayers.areAround({});

    opensAs(both);

    await waitFor(async () => expect(await friends.lastPlayed('friend_8')).toBe('never with you'));
    expect(asked).toEqual([Array.from({length: 8}, (_, at) => `friend_${at + 1}`)]);
  });

  test('should show who is online while when they last played is still being asked', async () => {
    followedPlayers.areAt([followedPlayers.someone('marco_egret')]);
    followedPlayers.areAround({marco_egret: 'online'});
    const games = followedPlayers.gamesAreHeld();

    opensAs(both);

    await games.next();
    expect(await friends.now('marco_egret')).toBe('online');
    expect(await friends.lastPlayed('marco_egret')).toBe('');
  });

  test('should be asked afresh when the tab is opened again', async () => {
    followedPlayers.areAt([followedPlayers.someone('marco_egret')]);
    followedPlayers.areAround({marco_egret: 'online'});
    opensAs(both);
    await waitFor(async () => expect(await friends.now('marco_egret')).toBe('online'));
    await friends.opens('Games');
    followedPlayers.areAround({marco_egret: 'playing'});

    await friends.opens('Friends');

    await waitFor(async () => expect(await friends.now('marco_egret')).toBe('playing'));
  });

  test('should stay as it was on a page the player turns back to', async () => {
    followedPlayers.areAt(followedPlayers.manyOf(9));
    const asked = followedPlayers.areAround({});
    opensAs(both);
    await waitFor(async () => expect(await friends.now('friend_1')).toBe('offline'));
    await friends.turnsTo('Next');
    await waitFor(async () => expect(await friends.now('friend_9')).toBe('offline'));

    await friends.turnsTo('Previous');

    expect(await friends.now('friend_1')).toBe('offline');
    await waitFor(async () => expect(await friends.lastPlayed('friend_8')).toBe('never with you'));
    expect(asked).toHaveLength(2);
  });

  test('should say why it may be missing when Lichess did not answer, and go on to when they last played', async () => {
    followedPlayers.areAt([followedPlayers.someone('marco_egret')]);
    followedPlayers.areNotSeen(500);
    followedPlayers.playedAt({marco_egret: Date.now()});

    opensAs(both);

    await waitFor(async () => expect(await friends.lastPlayed('marco_egret')).toBe('today'));
    expect(await friends.now('marco_egret')).toBe('not known');
    expect(await friends.announces(`Lichess did not answer, so who is online may be missing here. ${reloadWords}`))
      .toBeVisible();
  });

  test('should not be asked on the next page after Lichess did not answer', async () => {
    followedPlayers.areAt(followedPlayers.manyOf(9));
    followedPlayers.areNotSeen(500);
    opensAs(both);
    await friends.announces(`Lichess did not answer, so who is online may be missing here. ${reloadWords}`);
    const asked = followedPlayers.areAround({});

    await friends.turnsTo('Next');

    await waitFor(async () => expect(await friends.lastPlayed('friend_9')).toBe('never with you'));
    expect(asked).toEqual([]);
  });

  test('should be asked again when the tab is opened after Lichess did not answer', async () => {
    followedPlayers.areAt([followedPlayers.someone('marco_egret')]);
    followedPlayers.areNotSeen(500);
    opensAs(both);
    await friends.announces(`Lichess did not answer, so who is online may be missing here. ${reloadWords}`);
    await friends.opens('Games');
    followedPlayers.areAround({marco_egret: 'online'});

    await friends.opens('Friends');

    await waitFor(async () => expect(await friends.now('marco_egret')).toBe('online'));
  });

  test('should say Lichess sent something unreadable when who is online could not be read', async () => {
    followedPlayers.areAt([followedPlayers.someone('marco_egret')]);
    followedPlayers.areSeenUnreadably();
    followedPlayers.playedAt({marco_egret: Date.now()});

    opensAs(both);

    await waitFor(async () => expect(await friends.lastPlayed('marco_egret')).toBe('today'));
    expect(await friends.announces(
      `Lichess sent something unreadable, so who is online may be missing here. ${reloadWords}`
    )).toBeVisible();
  });

  test('should say Lichess sent something unreadable when who is online came back as a page', async () => {
    followedPlayers.areAt([followedPlayers.someone('marco_egret')]);
    followedPlayers.areSeenAsPage();
    followedPlayers.playedAt({marco_egret: Date.now()});

    opensAs(both);

    await waitFor(async () => expect(await friends.lastPlayed('marco_egret')).toBe('today'));
    expect(await friends.announces(
      `Lichess sent something unreadable, so who is online may be missing here. ${reloadWords}`
    )).toBeVisible();
  });

  test('should say both may be missing when Lichess is busy', async () => {
    followedPlayers.areAt([followedPlayers.someone('marco_egret')]);
    followedPlayers.areNotSeen(429);

    opensAs(both);

    expect(await friends.announces(
      `Lichess is busy, so who is online and when you last played may be missing here. ${reloadWords}`
    )).toBeVisible();
  });

  test('should give the later reason when Lichess did not answer when they last played, then was busy', async () => {
    followedPlayers.areAt(followedPlayers.manyOf(9));
    followedPlayers.areAround({});
    followedPlayers.gamesRefused(500);
    opensAs(both);
    expect(await friends.announces(
      `Lichess did not answer, so when you last played may be missing here. ${reloadWords}`
    )).toBeVisible();
    followedPlayers.areNotSeen(429);

    await friends.turnsTo('Next');

    expect(await friends.announces(
      `Lichess is busy, so who is online and when you last played may be missing here. ${reloadWords}`
    )).toBeVisible();
  });

  test('should give the later reason when Lichess was silent on one visit and busy on the next', async () => {
    followedPlayers.areAt([followedPlayers.someone('marco_egret')]);
    followedPlayers.areNotSeen(500);
    followedPlayers.gamesRefused(500);
    opensAs(both);
    await friends.announces(
      `Lichess did not answer, so who is online and when you last played may be missing here. ${reloadWords}`
    );
    await friends.opens('Games');
    followedPlayers.areNotSeen(429);

    await friends.opens('Friends');

    expect(await friends.announces(
      `Lichess is busy, so who is online and when you last played may be missing here. ${reloadWords}`
    )).toBeVisible();
  });

  test('should give the later reason when Lichess was silent and then busy', async () => {
    followedPlayers.areAt([followedPlayers.someone('marco_egret')]);
    followedPlayers.areNotSeen(500);
    followedPlayers.gamesRefused(429);

    opensAs(both);

    expect(await friends.announces(
      `Lichess is busy, so who is online and when you last played may be missing here. ${reloadWords}`
    )).toBeVisible();
  });
});

describe('when someone last played a player they follow', () => {
  beforeEach(() => {
    listedGames.areAt(lichess, {});
    followedPlayers.areAround({});
  });

  test('should be said once Lichess has answered', async () => {
    followedPlayers.areAt([followedPlayers.someone('marco_egret'), followedPlayers.someone('iris_mori')]);
    followedPlayers.playedAt({marco_egret: Date.now()});

    opensAs(both);

    await waitFor(async () => expect(await friends.lastPlayed('marco_egret')).toBe('today'));
    await waitFor(async () => expect(await friends.lastPlayed('iris_mori')).toBe('never with you'));
  });

  test('should be asked only about the players on show', async () => {
    followedPlayers.areAt(followedPlayers.manyOf(9));
    const asked = followedPlayers.playedAt({});

    opensAs(both);

    await waitFor(async () => expect(await friends.lastPlayed('friend_8')).toBe('never with you'));
    expect(asked).not.toContain('friend_9');
  });

  test('should be kept while the player looks at their games', async () => {
    followedPlayers.areAt([followedPlayers.someone('marco_egret')]);
    const asked = followedPlayers.playedAt({marco_egret: Date.now()});
    opensAs(both);
    await waitFor(async () => expect(await friends.lastPlayed('marco_egret')).toBe('today'));
    await friends.opens('Games');

    await friends.opens('Friends');

    expect(await friends.lastPlayed('marco_egret')).toBe('today');
    expect(asked).toEqual(['marco_egret']);
  });

  test('should be counted from the day the list is looked at', async () => {
    const {time, movesTo} = readerTime.heldIn('America/Chicago', '2026-12-20T05:59:00Z');
    followedPlayers.areAt([followedPlayers.someone('marco_egret')]);
    followedPlayers.playedAt({marco_egret: Date.parse('2026-12-20T05:59:00Z')});
    render(<TestApp at={friends.address} page={browserOf(both).tab()} time={time}/>);
    await waitFor(async () => expect(await friends.lastPlayed('marco_egret')).toBe('today'));
    await friends.opens('Games');
    movesTo('2026-12-20T06:01:00Z');

    await friends.opens('Friends');

    expect(await friends.lastPlayed('marco_egret')).toBe('yesterday');
  });

  test('should not be known when every game Lichess sent was aborted, since an older one may have been played', async () => {
    followedPlayers.areAt([followedPlayers.someone('marco_egret')]);
    followedPlayers.abortedAsManyAsAsked();

    opensAs(both);

    await waitFor(async () => expect(await friends.lastPlayed('marco_egret')).toBe('not known'));
  });

  test('should not be asked about the next player when Lichess is busy', async () => {
    followedPlayers.areAt([followedPlayers.someone('marco_egret'), followedPlayers.someone('iris_mori')]);
    const asked = followedPlayers.gamesRefused(429);

    opensAs(both);

    await waitFor(async () => expect(await friends.lastPlayed('iris_mori')).toBe('not known'));
    expect(asked).toEqual(['marco_egret']);
  });

  test('should say why it may be missing when Lichess is busy', async () => {
    followedPlayers.areAt([followedPlayers.someone('marco_egret')]);
    followedPlayers.gamesRefused(429);

    opensAs(both);

    expect(await friends.announces(
      'Lichess is busy, so when you last played may be missing here. Reload the page in a minute to ask again.'
    )).toBeVisible();
  });

  test('should say why it may be missing when Lichess did not answer', async () => {
    followedPlayers.areAt([followedPlayers.someone('marco_egret')]);
    followedPlayers.gamesRefused(500);

    opensAs(both);

    expect(await friends.announces(
      'Lichess did not answer, so when you last played may be missing here. Reload the page in a minute to ask again.'
    )).toBeVisible();
  });

  test('should be asked again when the player signs back in after the sign-in ended', async () => {
    followedPlayers.areAt([followedPlayers.someone('marco_egret')]);
    followedPlayers.gamesRefused(401);
    const visit = opensAs(both);
    expect(await banners.says('Your Lichess sign-in has ended. Sign in again.')).toBeVisible();
    followedPlayers.playedAt({marco_egret: Date.now()});

    signIn.keptByAnotherTab(visit, 'Ryan_D', 'lio_newer', both);

    await waitFor(async () => expect(await friends.lastPlayed('marco_egret')).toBe('today'));
  });

  test('should leave the word to a list that was cut short', async () => {
    followedPlayers.areCutShort([followedPlayers.someone('marco_egret')]);
    followedPlayers.gamesRefused(429);

    opensAs(both);

    await waitFor(async () => expect(await friends.lastPlayed('marco_egret')).toBe('not known'));
    expect(await friends.announces('Lichess stopped before the end of your list, so some players may be missing here. ' +
      'Reload the page in a minute to ask again.')).toBeVisible();
    expect(await friends.saysIfAny(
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

  const opensOnPhone = () => signIn.gamesAt(friends.address, signIn.phoneVariant, browserOf(both));

  const missing = 'Lichess is busy, so when you last played may be missing here. ' +
    'Reload the page in a minute to ask again.';

  test('should each have what they are doing now and a way to challenge them, and no more', async () => {
    opensOnPhone();

    expect(await friends.challengeLink('iris_mori')).toBeVisible();
    await waitFor(async () => expect(await friends.now('iris_mori')).toBe('online'));
    expect(await friends.columns()).toEqual(['player', 'now', 'what you can do']);
  });

  test('should show eight at a time, each with what they are doing now and a way to challenge them', async () => {
    const eight = Array.from({length: 8}, (_, at) => `friend_${at + 1}`);
    followedPlayers.areAt(followedPlayers.manyOf(23));
    opensOnPhone();

    expect(await friends.names()).toEqual(eight);
    expect(await friends.challengeLinks()).toEqual(eight.map(name => `Challenge ${name}`));
    await waitFor(async () => expect(await Promise.all(eight.map(friends.now))).toEqual(eight.map(() => 'offline')));
  });

  test('should be asked about their last game only once the window is wide enough to show it', async () => {
    const asked = followedPlayers.playedAt({});
    const {page} = opensOnPhone();
    await waitFor(async () => expect(await friends.now('iris_mori')).toBe('online'));
    expect(asked).toEqual([]);

    page.turnsInto('desktop');

    await waitFor(async () => expect(await friends.lastPlayed('iris_mori')).toBe('never with you'));
    expect(asked).toEqual(['iris_mori']);
  });

  test('should say nothing of an answer missing from a column the phone leaves off', async () => {
    followedPlayers.gamesRefused(429);
    const {page} = opensAs(both);
    await friends.announces(missing);

    page.turnsInto('phone');

    await waitFor(async () => expect(await friends.saysIfAny(missing)).toBeNull());
  });

  test('should put a player who turns the page at the top of the list', async () => {
    followedPlayers.areAt(followedPlayers.manyOf(9));
    followedPlayers.areAround({});
    opensOnPhone();
    await friends.list();

    await friends.turnsTo('Next');

    expect(await friends.announces('Showing 9 to 9 of 9.')).toBeVisible();
    await waitFor(async () => expect(await friends.landing()).toHaveFocus());
  });

  test('should still say who is online may be missing', async () => {
    followedPlayers.areNotSeen(429);
    opensOnPhone();

    expect(await friends.announces('Lichess is busy, so who is online may be missing here. ' +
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

    await friends.turnsTo('Next');

    expect((await games.next(2)).friend).toBe('friend_9');
    expect(first.isDropped()).toBe(true);
  });

  test('should hear about the players on the next page, with nothing said of the question dropped', async () => {
    followedPlayers.areAt(followedPlayers.manyOf(9));
    const games = followedPlayers.gamesAreHeld();
    opensAs(both);
    await games.next();

    await friends.turnsTo('Next');
    (await games.next(2)).lets(followedPlayers.linesOf([{id: 'iet0Heir', status: 'mate', lastMoveAt: Date.now()}]));

    await waitFor(async () => expect(await friends.lastPlayed('friend_9')).toBe('today'));
    expect(await friends.saysIfAny('Lichess did not answer, so when you last played may be missing here. ' +
      'Reload the page in a minute to ask again.')).toBeNull();
  });

  test('should let a move through when a game opens, and ask for the list again after', async () => {
    const held = followedPlayers.areHeld();
    const streams = lichessGame.streamsAt(lichess);
    const moves = lichessGame.movesAt(lichess);
    signIn.gamesAfter(Paths.home, `${Paths.games}?games-board=Xe0KZgVJ#chess-game`, browserOf(both));
    (await streams.live()).sends(lichessGame.full(''));
    await gameMenu.follow('Back to the dashboard');
    await friends.opens('Friends');
    const list = await held.next(3);

    await appAddress.back();
    await appAddress.back();
    (await streams.opens(2)).sends(lichessGame.full(''));
    await chessGame.whitePlays();

    expect(await moves.sentInAll(1)).toEqual(['e2e4']);
    expect(list.isDropped()).toBe(true);
    await moves.takes();
    await appAddress.forward();
    await appAddress.forward();
    (await held.next(6)).lets(followedPlayers.linesOf([followedPlayers.someone('marco_egret')]));
    expect(await friends.names()).toEqual(['marco_egret']);
  });
});

describe('asking Lichess for leave to read who a player follows', () => {
  beforeEach(() => {
    listedGames.areAt(lichess, {});
    followedPlayers.areAround({});
  });

  const gamesPermission = ['board:play'];

  const leavesToApprove = async (keep = true) => {
    const browser = signIn.siteBrowser();
    if (keep) signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_before', gamesPermission);
    const visit = signIn.gamesAt(friends.address, signIn.asItIs, browser);
    await friends.asksLichess();
    await waitFor(() => expect(visit.leftFor()).toHaveLength(1));
    visit.closes();
    return {address: new URL(visit.leftFor()[0]), browser, page: visit.page};
  };

  test('should wait for the player to press', async () => {
    const {time, passes} = playersTime.stepped();
    const {leftFor} = opensAs(gamesPermission, friends.address, time);

    expect(await friends.approval()).toBeVisible();
    await passes(1);
    expect(leftFor()).toEqual([]);
    expect(friends.listIfAny()).toBeNull();
  });

  test('should ask Lichess for the player who is signed in here', async () => {
    const {address} = await leavesToApprove();

    expect(address.searchParams.get('username')).toBe('Ryan_D');
  });

  test('should come back to the list, still kept on this computer', async () => {
    lichessSignIn.answers();
    playersAccess.taken();
    followedPlayers.areAt([followedPlayers.someone('marco_egret')]);

    const {closes, visitsInNewTab} = signIn.comesBack(await leavesToApprove(), {code: 'given'});

    expect(await friends.names()).toEqual(['marco_egret']);
    expect(appAddress.shown()).toBe(friends.address);
    closes();
    visitsInNewTab(friends.address);
    expect(await friends.names()).toEqual(['marco_egret']);
  });

  test('should leave the player signed in and say nothing when they decline', async () => {
    signIn.comesBack(await leavesToApprove(), {error: 'access_denied'});

    expect(await friends.approval()).toBeVisible();
    expect(await signIn.player('Ryan_D')).toBeVisible();
    expect(banners.saysIfAny('You said no on Lichess, so you are still signed out.')).toBeNull();
  });

  test('should say they are signed out when they decline after the sign-in ended', async () => {
    const left = await leavesToApprove();
    signIn.signsOutInAnotherTab(left);

    signIn.comesBack(left, {error: 'access_denied'});

    expect(await banners.says('You said no on Lichess, so you are still signed out.')).toBeVisible();
  });

  test('should say they are signed out when Lichess is busy after the sign-in ended', async () => {
    lichessSignIn.answersWith(429);
    const left = await leavesToApprove();
    signIn.signsOutInAnotherTab(left);

    signIn.comesBack(left, {code: 'given'});

    expect(await banners.says('Lichess is busy, so you are still signed out. Try again in a minute.')).toBeVisible();
  });

  test('should say the browser does not let this site sign them in when nobody is signed in any more', async () => {
    lichessSignIn.answers();
    playersAccess.taken();
    const left = await leavesToApprove();

    signIn.comesBack(left, {code: 'given'}, signIn.keepsOnlyForTab);

    expect(await banners.says('This browser does not let this site keep your sign-in, so it cannot sign you in.'))
      .toBeVisible();
  });

  test('should not ask again while Lichess is being told yes', async () => {
    const {lets} = lichessSignIn.holdsItsAnswer();
    playersAccess.taken();
    followedPlayers.areAt([followedPlayers.someone('marco_egret')]);
    signIn.comesBack(await leavesToApprove(), {code: 'given'});

    expect(await friends.announces('Asking Lichess who you follow.')).toBeVisible();
    expect(friends.approvalIfAny()).toBeNull();
    lets.answer();
    expect(await friends.names()).toEqual(['marco_egret']);
  });

  test('should not ask again when another tab keeps a game while Lichess is being told yes', async () => {
    const {lets} = lichessSignIn.holdsItsAnswer();
    playersAccess.taken();
    followedPlayers.areAt([followedPlayers.someone('marco_egret')]);
    const left = await leavesToApprove();
    signIn.comesBack(left, {code: 'given'});
    await friends.announces('Asking Lichess who you follow.');

    left.browser.tab().localStorage.setItem('chess-games', '[]');
    await friends.opens('Games');
    await friends.opens('Friends');

    expect(await friends.announces('Asking Lichess who you follow.')).toBeVisible();
    expect(friends.approvalIfAny()).toBeNull();
    lets.answer();
    expect(await friends.names()).toEqual(['marco_egret']);
  });

  test('should say the approval did not come, and leave the player signed in', async () => {
    lichessSignIn.answersWith(429);

    signIn.comesBack(await leavesToApprove(), {code: 'given'});

    expect(await banners.says('Lichess is busy, so it has not approved this yet. Try again in a minute.'))
      .toBeVisible();
    expect(await signIn.player('Ryan_D')).toBeVisible();
  });

  test('should not be given by another player, who is signed out again', async () => {
    const taken = playersAccess.taken();
    lichessSignIn.answers('Grace');

    const {closes, visitsInNewTab} = signIn.comesBack(await leavesToApprove(), {code: 'given'});

    expect(await banners.says('You approved this on Lichess as another player, so nothing has changed here. ' +
      'Try again with the account you use here.')).toBeVisible();
    expect(await signIn.player('Ryan_D')).toBeVisible();
    expect(await friends.approval()).toBeVisible();
    expect(taken).toEqual(['Bearer lio_madeUp']);
    closes();
    visitsInNewTab(friends.address);
    expect(await signIn.player('Ryan_D')).toBeVisible();
  });

  test('should keep nothing of the answer when the player signs out before it comes', async () => {
    const {lets} = lichessSignIn.holdsItsAnswer();
    const taken = playersAccess.taken();
    const left = await leavesToApprove();
    const {closes, visitsAgain} = signIn.comesBack(left, {code: 'given'});
    await friends.announces('Asking Lichess who you follow.');
    await signIn.opensAccount();
    await signIn.signsOut();

    lets.answer();

    await waitFor(() => expect(taken).toEqual(['Bearer lio_before', 'Bearer lio_madeUp']));
    expect(await signIn.opener()).toBeVisible();
    expect(banners.panel()).toBeNull();
    closes();
    visitsAgain(Paths.games);
    expect(await signIn.opener()).toBeVisible();
  });

  const waitsForAnswer = async (time?: PageTime) => {
    const {lets} = lichessSignIn.holdsItsAnswer();
    const taken = playersAccess.taken();
    const left = await leavesToApprove();
    const visit = signIn.comesBack(left, {code: 'given'}, signIn.asItIs, time);
    await friends.announces('Asking Lichess who you follow.');
    return {lets, taken, left, visit};
  };

  test('should be signed out at once when another tab signs out before Lichess answers', async () => {
    const {left} = await waitsForAnswer();

    signIn.signsOutInAnotherTab(left);

    expect(await signIn.opener()).toBeVisible();
  });

  test('should give the answer back and say nothing when another tab signed out before it came', async () => {
    const {lets, taken, left} = await waitsForAnswer();
    signIn.signsOutInAnotherTab(left);
    await signIn.opener();

    lets.answer();

    await waitFor(() => expect(taken).toEqual(['Bearer lio_madeUp']));
    expect(await signIn.opener()).toBeVisible();
    expect(banners.panel()).toBeNull();
  });

  test('should still be signed out after a reload when another tab signed out before the answer', async () => {
    const {lets, taken, left, visit} = await waitsForAnswer();
    signIn.signsOutInAnotherTab(left);
    lets.answer();
    await waitFor(() => expect(taken).toHaveLength(1));

    visit.closes();
    visit.visitsAgain(Paths.games);

    expect(await signIn.opener()).toBeVisible();
  });

  test('should give the answer back when another tab signed out while the player was on another page', async () => {
    const {lets, taken, left} = await waitsForAnswer();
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
    const {time, movesTo} = readerTime.heldIn('UTC', new Date().toISOString());
    const {lets} = await waitsForAnswer(time);
    movesTo(new Date(Date.now() + 2 * timeLengths.millisecondsInHour).toISOString());

    lets.beBusy();

    expect(await banners.says('Lichess is busy, so you are still signed out. Try again in a minute.')).toBeVisible();
  });

  test('should say nothing when Lichess is busy after the player signed out', async () => {
    const {lets} = await waitsForAnswer();
    await signIn.opensAccount();
    await signIn.signsOut();

    lets.beBusy();
    await goesHomeAndBack();

    expect(banners.panel()).toBeNull();
  });

  test('should say nothing when Lichess does not answer after the player signed out', async () => {
    const {lets} = await waitsForAnswer();
    await signIn.opensAccount();
    await signIn.signsOut();

    lets.beOutOfReach();
    await goesHomeAndBack();

    expect(banners.panel()).toBeNull();
  });

  test('should say nothing when Lichess refuses after another tab signed out', async () => {
    const {lets, left} = await waitsForAnswer();
    signIn.signsOutInAnotherTab(left);
    await signIn.opener();

    lets.refuse();
    await goesHomeAndBack();

    expect(banners.panel()).toBeNull();
  });

  test('should say it is signing in when Lichess ends the old sign-in before it answers', async () => {
    const {lets} = await waitsForAnswer();
    listedGames.areRefusedAt(lichess, 401);
    followedPlayers.areAt([]);

    await friends.opens('Games');

    expect(await playerSeat.announces('Signing in…')).toBeVisible();
    expect(signIn.openerIfAny()).toBeNull();
    listedGames.areAt(lichess, {});
    lets.answer();
    expect(await signIn.player('Ryan_D')).toBeVisible();
  });

  test('should sign in whoever approved when another tab signed out during the trip', async () => {
    lichessSignIn.answers('Grace');
    followedPlayers.areAt([followedPlayers.someone('marco_egret')]);
    const left = await leavesToApprove();
    signIn.signsOutInAnotherTab(left);

    signIn.comesBack(left, {code: 'given'});

    expect(await signIn.player('Grace')).toBeVisible();
  });

  test('should say the browser has no room for the approval, and keep the sign-in before it', async () => {
    const taken = playersAccess.taken();
    lichessSignIn.answers();
    const left = await leavesToApprove();
    left.browser.fillsUp();

    signIn.comesBack(left, {code: 'given'});

    expect(await banners.says('This browser has no more room to keep the approval. Remove a game and try again.'))
      .toBeVisible();
    expect(await signIn.player('Ryan_D')).toBeVisible();
    expect(taken).toEqual(['Bearer lio_madeUp']);
  });

  test('should be asked again when Lichess says it has no leave', async () => {
    followedPlayers.areRefused(403);

    opensAs(both);

    expect(await friends.approval()).toBeVisible();
  });
});
