import {waitFor, within} from '@testing-library/react';
import {Paths} from '@navigation';
import {environment} from '@transport';
import {appAddress} from '@__test_support/address';
import {heldClock} from '@__test_support/heldClock';
import {FreshBrowser} from '@__test_support/freshBrowser';
import {chessDashboard} from '../Chess/__test_support/chessDashboard';
import {newGame} from '../Chess/__test_support/newGame';
import {listedGames} from '../Chess/lichess/__test_support/listedGames';
import {signIn} from '../Chess/lichess/__test_support/signIn';
import {KeptGame, keptGames} from '../Chess/kept';

const lichess = environment.lichessDomain;

const kept: KeptGame = {
  type: 'computer', level: 3, side: 'white', id: 'Qw8FX7qv', lastPlayed: 5, owner: 'Ryan_D', moves: []
};

const local: KeptGame = {
  type: 'local', id: 'one', lastPlayed: 3, owner: 'Ryan_D',
  moves: [{from: 'e2', to: 'e4'}, {from: 'e7', to: 'e5'}, {from: 'd2', to: 'd4'}]
};

const afterOneMove = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1';

const afterTwoMoves = 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2';

const aBrowserHolding = (...games: readonly KeptGame[]): FreshBrowser => {
  const browser = signIn.siteBrowser();
  games.forEach(game => keptGames.writeTo(browser.tab(), game));
  return browser;
};

const opensTheDashboard = (browser = signIn.siteBrowser(), player = 'Ryan_D') => {
  signIn.keptByAnotherTab({browser}, player, 'lio_madeUp');
  return signIn.gamesAt(Paths.games, signIn.asItIs, browser);
};

const firstCard = async () => within((await chessDashboard.cards('Your boards'))[0]);

describe('a player’s games on Lichess', () => {
  test('should be listed in a browser that keeps none of them', async () => {
    listedGames.areAt(lichess, {going: [listedGames.going({level: 6, side: 'black', fen: afterOneMove})]});

    opensTheDashboard();

    expect(await chessDashboard.diagrams('Your boards')).toEqual(['The board after 1 move']);
    expect(await chessDashboard.tagsOfTheFirst('Your boards'))
      .toEqual(expect.arrayContaining(['computer, level 6', 'black']));
    expect((await firstCard()).getByText('Your move')).toBeVisible();
    expect((await firstCard()).getByRole('link', {name: 'Continue'})).toBeVisible();
  });

  test('should say whose move it is when it is the computer’s', async () => {
    listedGames.areAt(lichess, {going: [listedGames.going({side: 'white', fen: afterOneMove})]});

    opensTheDashboard();

    expect((await firstCard()).getByText('Computer to move')).toBeVisible();
  });

  test('should say how a finished one ended, and offer to replay it', async () => {
    listedGames.areAt(lichess, {finished: [listedGames.finished({side: 'white', status: 'resign', winner: 'black'})]});

    opensTheDashboard();

    expect((await firstCard()).getByText('You resigned. The computer wins.')).toBeVisible();
    expect((await firstCard()).getByRole('link', {name: 'Replay'})).toBeVisible();
  });

  test('should be drawn as Lichess has it when this browser keeps it too', async () => {
    listedGames.areAt(lichess, {going: [listedGames.going({id: kept.id, fen: afterTwoMoves})]});

    opensTheDashboard(aBrowserHolding(kept));

    await chessDashboard.diagramSaid('The board after 2 moves');
    expect(await chessDashboard.diagrams('Your boards')).toEqual(['The board after 2 moves']);
  });

  test('should offer no Remove', async () => {
    listedGames.areAt(lichess, {going: [listedGames.going({id: kept.id, fen: afterTwoMoves})]});

    opensTheDashboard(aBrowserHolding(kept));

    await chessDashboard.diagramSaid('The board after 2 moves');
    expect((await firstCard()).queryByRole('button', {name: 'Remove'})).toBeNull();
  });

  test('should leave Remove on a kept game Lichess no longer lists', async () => {
    listedGames.areAt(lichess, {finished: [listedGames.finished({id: 'iet0Heir'})]});

    opensTheDashboard(aBrowserHolding(kept));

    await chessDashboard.diagramSaid('The board after 1 move');
    expect((await firstCard()).getByRole('button', {name: 'Remove'})).toBeVisible();
  });

  test('should show the kept copy while Lichess is asked', async () => {
    listedGames.areHeldAt(lichess, {going: [listedGames.going({id: kept.id, fen: afterTwoMoves})]});

    opensTheDashboard(aBrowserHolding(kept));

    expect(await chessDashboard.diagrams('Your boards')).toEqual(['A board set up for a new game']);
    expect(await chessDashboard.says('Asking Lichess for your games.')).toBeVisible();
  });

  test('should keep the focus on the link when Lichess’s answer replaces the kept copy', async () => {
    const {lets} = listedGames.areHeldAt(lichess, {going: [listedGames.going({id: kept.id, fen: afterTwoMoves})]});
    opensTheDashboard(aBrowserHolding(kept));
    (await firstCard()).getByRole('link', {name: 'Continue'}).focus();

    lets.answer();

    await chessDashboard.diagramSaid('The board after 2 moves');
    expect((await firstCard()).getByRole('link', {name: 'Continue'})).toHaveFocus();
  });

  test('should come in Lichess’s order while they are going, before the games of two players here', async () => {
    listedGames.areAt(lichess, {going: [
      listedGames.going({id: 'urgent01', fen: afterTwoMoves}), listedGames.going({id: 'anytime1', fen: afterOneMove})
    ]});

    opensTheDashboard(aBrowserHolding(local));

    await chessDashboard.diagramSaid('The board after 1 move');
    expect(await chessDashboard.diagrams('Your boards'))
      .toEqual(['The board after 2 moves', 'The board after 1 move', 'The board after 3 moves']);
  });

  test('should come in one run with the finished games kept here, the newest first', async () => {
    listedGames.areAt(lichess, {finished: [
      listedGames.finished({id: 'newest01', lastMoveAt: 9, lastFen: afterTwoMoves}),
      listedGames.finished({id: 'oldest01', lastMoveAt: 1, lastFen: afterOneMove})
    ]});

    opensTheDashboard(aBrowserHolding({...local, ending: {type: 'drawn'}}));

    await chessDashboard.diagramSaid('The board after 1 move');
    expect(await chessDashboard.diagrams('Your boards'))
      .toEqual(['The board after 2 moves', 'The board after 3 moves', 'The board after 1 move']);
  });

  test('should be asked for again when the player comes back to the dashboard', async () => {
    const browser = signIn.siteBrowser();
    const sent = listedGames.areAt(lichess, {going: [listedGames.going()]});
    signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_madeUp');
    signIn.gamesAfter(Paths.home, Paths.games, browser);
    await firstCard();
    const askedBefore = sent.length;
    await chessDashboard.starts();

    await appAddress.back();

    await firstCard();
    await waitFor(() => expect(sent.length).toBeGreaterThan(askedBefore));
  });

  test('should not be shown to the player who signs in before Lichess has answered', async () => {
    const browser = signIn.siteBrowser();
    const {sent, lets} = listedGames.areHeldAt(lichess, {going: [listedGames.going()]});
    opensTheDashboard(browser);
    await waitFor(() => expect(sent.length).toBeGreaterThan(0));
    listedGames.areAt(lichess, {});
    signIn.keptByAnotherTab({browser}, 'Grace', 'lio_another');
    await signIn.player('Grace');

    lets.answer();

    expect(await chessDashboard.says(
      'None yet. Start a game while you are signed in, and it is listed here.')).toBeVisible();
  });

  test('should be taken off the page when another player signs in', async () => {
    const browser = signIn.siteBrowser();
    listedGames.areAt(lichess, {going: [listedGames.going()]});
    opensTheDashboard(browser);
    await firstCard();
    listedGames.areHeldAt(lichess, {});

    signIn.keptByAnotherTab({browser}, 'Grace', 'lio_another');

    expect(await chessDashboard.says('Asking Lichess for your games.')).toBeVisible();
    expect(chessDashboard.hasNoBoards()).toBe(true);
  });

  test('should end the sign-in, and say so, when Lichess no longer takes it', async () => {
    listedGames.areRefusedAt(lichess, 401);

    opensTheDashboard();

    expect(await signIn.says('Your Lichess sign-in has ended. Sign in again.')).toBeVisible();
    expect(await signIn.opener()).toBeVisible();
  });
});

describe('what Your boards says', () => {
  test('should say where a player’s games are kept', async () => {
    opensTheDashboard();

    expect(await chessDashboard.says('Games you play while signed in, shown only while you are signed in. ' +
      'This browser keeps games for two players. Lichess keeps games against its computer, ' +
      'and your newest are listed here.')).toBeVisible();
  });

  test('should say Lichess is busy, and keep the boards this browser has', async () => {
    listedGames.areRefusedAt(lichess, 429);

    opensTheDashboard(aBrowserHolding(local));

    expect(await chessDashboard.says('Lichess is busy, so some of your games may be missing here. ' +
      'Reload the page in a minute to ask again.')).toBeVisible();
    expect(await chessDashboard.diagrams('Your boards')).toEqual(['The board after 3 moves']);
  });

  test('should say Lichess did not answer', async () => {
    listedGames.areRefusedAt(lichess, 500);

    opensTheDashboard();

    expect(await chessDashboard.says('Lichess did not answer, so some of your games may be missing here. ' +
      'Reload the page in a minute to ask again.')).toBeVisible();
    expect(chessDashboard.saysIfAny(/^None yet\. Start a game/)).toBeNull();
  });
});

describe('starting a game while Lichess is asked for the others', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  test('should start it once Lichess has left the list unanswered for ten seconds', async () => {
    heldClock.hold();
    const list = listedGames.areHeldAt(lichess, {});
    const asked = newGame.lichessStarts('Xe0KZgVJ');
    opensTheDashboard();
    await newGame.forOnePlayer();
    await waitFor(() => expect(list.sent).toHaveLength(1));
    await newGame.starts();
    expect(asked).toEqual([]);

    await heldClock.moves(10_000);

    await waitFor(() => expect(signIn.address()).toContain('games-board=Xe0KZgVJ'));
    expect(asked).toHaveLength(1);
  });
});
