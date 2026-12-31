import {waitFor} from '@testing-library/react';
import {Paths} from '@navigation';
import {timeLengths} from '@components/dates';
import {environment} from '@transport';
import {FreshBrowser} from '@__test_support/freshBrowser';
import type {PageTime} from '@page/pageTime';
import {lichessGame, playersAccess} from '@components/lichess/__test_support';
import {banners} from '@banners/Banners/__test_support/banners';
import {chessGame} from '../Chess/ChessGame/__test_support/chessGame';
import {chessBoard} from '../Chess/ChessGame/ChessBoard/__test_support/chessBoard';
import {chessSides} from '../Chess/ChessGame/ChessSides/__test_support/chessSides';
import {promotionChoice} from '../Chess/ChessGame/PromotionChoice/__test_support/promotionChoice';
import {gameMenu} from '../Chess/gameMenu/GameMenu/__test_support/gameMenu';
import {chessDashboard} from '../Chess/ChessClub/ChessDashboard/__test_support/chessDashboard';
import {newGame} from '../Chess/newGame/NewGame/__test_support/newGame';
import {playersTime} from '../Chess/__test_support/playersTime';
import {signIn} from '../Chess/seat/__test_support/signIn';
import {unopenedGameNote} from '../Chess/boards/KeptBoards/__test_support/unopenedGameNote';
import {KeptGame, keptGames} from '../Chess/keptGames';
import {movesCard} from '../Chess/ChessGame/MovesCard/__test_support/movesCard';

const {millisecondsInSecond} = timeLengths;

// jsdom has no locks, and Node's are the same Web Locks a browser has
const {locks} = await vi.importActual<{locks: LockManager}>('node:worker_threads');

const lichess = environment.lichessDomain;

const kept: KeptGame = {
  type: 'online', opponent: {type: 'computer', level: 3}, side: 'white', id: 'Xe0KZgVJ', lastPlayed: 1, owner: 'Ryan_D',
  moves: [{from: 'e2', to: 'e4'}]
};

const board = `${Paths.games}?games-board=Xe0KZgVJ#chess-game`;

const behind = 'Lichess stopped answering, so this board may be behind. Trying again.';

const busyBehind = 'Lichess is busy, so this board may be behind. Trying again in a minute.';

const signInEnded = 'Your Lichess sign-in has ended. Sign in again.';

const signInFirst = 'Sign in to open that game.';

const anothersSaid = 'That game is kept for the player who played it. Sign in as that player to open it.';

const notThere = 'That game is not one of yours.';

const browserOf = (name: string, ...games: readonly KeptGame[]): FreshBrowser => {
  const browser = signIn.siteBrowser();
  games.forEach(game => keptGames.writeTo(browser.tab(), game));
  signIn.keptByAnotherTab({browser}, name, 'lio_madeUp');
  return browser;
};

const opensBoardIn = (browser: FreshBrowser, time?: PageTime) =>
  signIn.gamesAt(board, signIn.asItIs, browser, time);

const keptIn = (browser: FreshBrowser): readonly KeptGame[] =>
  keptGames.readFrom(browser.tab()).map(({games}) => games).orElse([]);

describe('following a game against the computer', () => {
  test('should show each position as Lichess sends it', async () => {
    const streams = lichessGame.streamsAt(lichess);
    opensBoardIn(browserOf('Ryan_D', kept));
    const stream = await streams.live();
    stream.sends(lichessGame.full('e2e4'));

    stream.sends(lichessGame.state('e2e4 e7e5'));

    await waitFor(async () => expect(await chessBoard.nameOf('e5')).toBe('e5, black pawn'));
  });

  test('should say whose move it is when the position changes', async () => {
    const streams = lichessGame.streamsAt(lichess);
    opensBoardIn(browserOf('Ryan_D', kept));
    expect(await chessGame.heard()).toBe('Computer to move.');

    (await streams.live()).sends(lichessGame.full('e2e4 e7e5'));

    await waitFor(async () => expect(await chessGame.heard()).toBe('Your move.'));
  });

  test('should keep each position in this browser', async () => {
    const streams = lichessGame.streamsAt(lichess);
    const browser = browserOf('Ryan_D', kept);
    opensBoardIn(browser);

    (await streams.live()).sends(lichessGame.full('e2e4 e7e5'));

    await waitFor(() =>
      expect(keptIn(browser)[0].moves).toEqual([{from: 'e2', to: 'e4'}, {from: 'e7', to: 'e5'}]));
  });

  test('should leave a game in its place among the boards when Lichess sends nothing new', async () => {
    const streams = lichessGame.streamsAt(lichess);
    const browser = browserOf('Ryan_D', kept);
    opensBoardIn(browser);
    const stream = await streams.live();

    stream.sends(lichessGame.full('e2e4'));
    stream.breaks();

    expect(await chessGame.said(behind)).toBeVisible();
    expect(keptIn(browser)).toEqual([kept]);
  });

  test('should say a position could not be kept when the browser has no more room', async () => {
    const streams = lichessGame.streamsAt(lichess);
    const browser = browserOf('Ryan_D', kept);
    opensBoardIn(browser);
    const stream = await streams.live();
    browser.fillsUp();

    stream.sends(lichessGame.full('e2e4 e7e5 g1f3 b8c6 f1c4 g8f6'));

    expect(await chessGame.noMoreRoomSaid()).toBeVisible();
  });

  test('should say the board may be behind because Lichess is busy when it asks for a wait', async () => {
    const {time, passes} = playersTime.stepped();
    const streams = lichessGame.streamsAt(lichess);
    opensBoardIn(browserOf('Ryan_D', kept), time);
    const stream = await streams.live();
    stream.sends(lichessGame.full('e2e4'));
    lichessGame.answersWith(lichess, 429);
    stream.breaks();
    await chessGame.said(behind);

    await passes(millisecondsInSecond);

    expect(await chessGame.said(busyBehind)).toBeVisible();
  });

  test('should say the board is up to date again once Lichess answers', async () => {
    const {time, passes} = playersTime.stepped();
    const streams = lichessGame.streamsAt(lichess);
    opensBoardIn(browserOf('Ryan_D', kept), time);
    const stream = await streams.live();
    stream.sends(lichessGame.full('e2e4'));
    stream.breaks();
    expect(await chessGame.said(behind)).toBeVisible();

    await passes(millisecondsInSecond);
    (await streams.live()).sends(lichessGame.full('e2e4'));

    await waitFor(async () => expect(await movesCard.saysIfAny(behind)).toBeNull());
  });

  test('should close, and not be asked for again, when someone else signs in after its player', async () => {
    const streams = lichessGame.streamsAt(lichess);
    const browser = browserOf('Ryan_D', kept);
    opensBoardIn(browser);
    (await streams.live()).sends(lichessGame.full('e2e4 e7e5'));
    await waitFor(async () => expect(await chessBoard.nameOf('e5')).toBe('e5, black pawn'));
    signIn.signsOutInAnotherTab({browser});
    await signIn.opener();

    signIn.keptByAnotherTab({browser}, 'Grace', 'lio_another');

    expect(await signIn.player('Grace')).toBeVisible();
    expect(await unopenedGameNote.says(anothersSaid)).toBeVisible();
    expect(streams.tokens).toEqual(['Bearer lio_madeUp']);
  });

  test('should be followed as the new player when someone else takes the seat', async () => {
    const streams = lichessGame.streamsAt(lichess);
    const browser = browserOf('Ryan_D');
    opensBoardIn(browser);
    await streams.live();

    signIn.keptByAnotherTab({browser}, 'Grace', 'lio_another');

    await waitFor(() => expect(streams.tokens).toEqual(['Bearer lio_madeUp', 'Bearer lio_another']));
  });

  describe('when the same player signs in again in another tab', () => {
    const signsInAgainElsewhere = async () => {
      const {time, passes} = playersTime.stepped();
      const streams = lichessGame.streamsAt(lichess);
      const browser = browserOf('Ryan_D', kept);
      const visit = opensBoardIn(browser, time);
      const stream = await streams.live();
      stream.sends(lichessGame.full('e2e4'));
      signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_newer');
      lichessGame.refuses(lichess, 'lio_madeUp');
      stream.breaks();
      await chessGame.said(behind);
      await passes(millisecondsInSecond);
      await waitFor(() => expect(streams.tokens).toEqual(['Bearer lio_madeUp', 'Bearer lio_newer']));
      return {streams, visit};
    };

    test('should go on following the game', async () => {
      const {streams} = await signsInAgainElsewhere();

      (await streams.live()).sends(lichessGame.full('e2e4 e7e5'));

      await waitFor(async () => expect(await chessBoard.nameOf('e5')).toBe('e5, black pawn'));
    });

    test('should not say the sign-in has ended', async () => {
      const {streams} = await signsInAgainElsewhere();

      (await streams.live()).sends(lichessGame.full('e2e4 e7e5'));

      await waitFor(async () => expect(await chessGame.heard()).toBe('The computer, pawn, e7 to e5. Your move.'));
      expect(banners.saysIfAny(signInEnded)).toBeNull();
    });

    test('should stop following when the player leaves', async () => {
      const {streams, visit} = await signsInAgainElsewhere();
      const followed = await streams.live();

      visit.closes();

      await waitFor(() => expect(followed.isLive()).toBe(false));
    });
  });

  test('should follow in one tab, and in the next when that one closes', async () => {
    const streams = lichessGame.streamsAt(lichess);
    const browser = browserOf('Ryan_D', kept);
    const withLocks = () => signIn.gamesAt(board, page => ({...page, navigator: {locks}}), browser);
    const first = withLocks();
    const followed = await streams.live();
    withLocks();
    followed.sends(lichessGame.full('e2e4 e7e5'));
    await waitFor(() => expect(keptIn(browser)[0].moves).toHaveLength(2));
    expect(await streams.live()).toBe(followed);

    first.closes();

    await waitFor(async () => expect(await streams.live()).not.toBe(followed));
  });
});

describe('two tabs on the same game', () => {
  const playersMove: KeptGame = {...kept, moves: [{from: 'e2', to: 'e4'}, {from: 'e7', to: 'e5'}]};

  const opensTabIn = (browser: FreshBrowser, time?: PageTime) =>
    signIn.gamesAt(board, page => ({...page, navigator: {locks}}), browser, time);

  const boardTakesMoves = () => waitFor(async () =>
    expect(await chessBoard.found()).toHaveAccessibleDescription(/Enter picks up a piece/));

  const boardWaits = () => waitFor(async () =>
    expect(await chessBoard.found()).toHaveAccessibleDescription('Arrow keys move between squares.'));

  const opensTwoTabs = async (moves = 'e2e4 e7e5') => {
    const {time, ...steps} = playersTime.stepped();
    const streams = lichessGame.streamsAt(lichess);
    const sending = lichessGame.movesAt(lichess);
    const browser = browserOf('Ryan_D', playersMove);
    const first = opensTabIn(browser, time);
    const followed = await streams.live();
    followed.sends(lichessGame.full(moves));
    await boardTakesMoves();
    first.goesToBackground();
    opensTabIn(browser, time);
    await boardTakesMoves();
    return {streams, sending, first, followed, ...steps};
  };

  test('should move in the second while the first follows and does nothing', async () => {
    const {streams, sending, followed} = await opensTwoTabs();

    await chessBoard.pressInTurn('d2', 'd4');

    expect(await sending.sentInAll(1)).toEqual(['d2d4']);
    expect(await streams.live()).toBe(followed);
  });

  test('should take no move in the second once Lichess tells the first that the game has ended', async () => {
    const {sending, followed} = await opensTwoTabs();
    const askedToStart = newGame.lichessAnswers(429);
    followed.sends(lichessGame.state('e2e4 e7e5', 'resign', 'black'));
    expect(await chessGame.said('You resigned. The computer wins.')).toBeVisible();

    await chessBoard.pressInTurn('d2', 'd4');

    expect(await chessBoard.nameOf('d2')).toBe('d2, white pawn');
    await gameMenu.choose('Play again');
    await waitFor(() => expect(askedToStart).toHaveLength(1));
    expect(sending.sent).toEqual([]);
  });

  test('should wait for Lichess in the only tab', async () => {
    const streams = lichessGame.streamsAt(lichess);
    const sending = lichessGame.movesAt(lichess);
    opensTabIn(browserOf('Ryan_D', playersMove));
    const stream = await streams.live();
    await boardWaits();

    await chessBoard.pressInTurn('d2', 'd4');

    expect(await chessBoard.nameOf('d2')).toBe('d2, white pawn');
    stream.sends(lichessGame.full('e2e4 e7e5'));
    await boardTakesMoves();
    await chessBoard.pressInTurn('c2', 'c4');
    expect(await sending.sentInAll(1)).toEqual(['c2c4']);
  });

  test('should wait for Lichess in the second once it takes over', async () => {
    const {streams, sending, first} = await opensTwoTabs();
    first.closes();
    await boardWaits();

    await chessBoard.pressInTurn('d2', 'd4');

    expect(await chessBoard.nameOf('d2')).toBe('d2, white pawn');
    (await streams.live()).sends(lichessGame.full('e2e4 e7e5'));
    await boardTakesMoves();
    await chessBoard.pressInTurn('c2', 'c4');
    expect(await sending.sentInAll(1)).toEqual(['c2c4']);
  });

  test('should not ask what a pawn becomes while the second waits for Lichess', async () => {
    const {first} = await opensTwoTabs('a2a4 b7b5 a4b5 a7a6 b5a6 c8b7 a6b7 b8c6');
    await chessBoard.press('b7');
    first.closes();
    await boardWaits();

    await chessBoard.press('a8');

    expect(promotionChoice.ifAny()).toBeNull();
    expect(await chessBoard.nameOf('b7')).toBe('b7, white pawn, picked up');
  });

  test('should follow in the second when Lichess has no more to send the first, which is still open', async () => {
    const {streams, followed} = await opensTwoTabs();

    followed.sends(lichessGame.state('e2e4 e7e5', 'resign'));

    await waitFor(async () => expect(await streams.live()).not.toBe(followed));
  });

  test('should go on following in the first while it is only behind', async () => {
    const {streams, followed, passes, waitStarts} = await opensTwoTabs();
    const timesOpened = streams.timesOpened();

    followed.breaks();
    await waitStarts(millisecondsInSecond);
    await passes(millisecondsInSecond);

    await waitFor(() => expect(streams.timesOpened()).toBe(timesOpened + 1));
    await boardTakesMoves();
  });
});

describe('the address of a game this browser does not keep', () => {
  const noGameAnswer = 'Lichess did not answer, so this game is not open. Try again in a minute.';

  test('should open the game Lichess has there', async () => {
    const streams = lichessGame.streamsAt(lichess);
    opensBoardIn(browserOf('Ryan_D'));

    (await streams.live()).sends(lichessGame.full('e2e4', {side: 'black'}));

    expect(await chessSides.read()).toEqual(['Computer white', 'Ryan_D black to move']);
  });

  test('should show the game as Lichess has it from the first board on', async () => {
    const streams = lichessGame.streamsAt(lichess);
    opensBoardIn(browserOf('Ryan_D'));

    (await streams.live()).sends(lichessGame.full('e2e4'));

    expect(await chessBoard.nameWhenFirstShown('e4')).toBe('e4, white pawn');
  });

  test('should show how an ended game ended from the first board on', async () => {
    const streams = lichessGame.streamsAt(lichess);
    opensBoardIn(browserOf('Ryan_D'));

    (await streams.live()).sends(lichessGame.full('e2e4', {status: 'resign', winner: 'black'}));

    expect(await chessGame.saidWhenFirstShown('You resigned. The computer wins.')).toBeVisible();
  });

  test('should keep the game it opens, a new one included', async () => {
    const streams = lichessGame.streamsAt(lichess);
    const browser = browserOf('Ryan_D');
    opensBoardIn(browser);

    (await streams.live()).sends(lichessGame.full(''));

    await waitFor(() => expect(keptIn(browser)).toEqual([expect.objectContaining(
      {
        type: 'online', opponent: {type: 'computer', level: 3}, side: 'white',
        id: 'Xe0KZgVJ', owner: 'Ryan_D', moves: []
      }
    )]));
  });

  test('should open the game even when the browser has no room to keep it', async () => {
    const streams = lichessGame.streamsAt(lichess);
    const browser = browserOf('Ryan_D');
    browser.fillsUp();
    opensBoardIn(browser);

    (await streams.live()).sends(lichessGame.full('e2e4'));

    expect(await chessBoard.nameOf('e4')).toBe('e4, white pawn');
    expect(await chessGame.noMoreRoomSaid()).toBeVisible();
  });

  test('should say it is asking Lichess until the answer comes', async () => {
    lichessGame.streamsAt(lichess);

    opensBoardIn(browserOf('Ryan_D'));

    expect(await unopenedGameNote.announces('Asking Lichess for this game.')).toBeVisible();
  });

  test('should say Lichess did not answer after twenty seconds of silence', async () => {
    const {time, passes} = playersTime.stepped();
    const streams = lichessGame.streamsAt(lichess);
    opensBoardIn(browserOf('Ryan_D'), time);
    await streams.live();

    await passes(20 * millisecondsInSecond - 1);
    expect(await unopenedGameNote.saysIfAny(noGameAnswer)).toBeNull();
    await passes(1);

    expect(await unopenedGameNote.announces(noGameAnswer)).toBeVisible();
  });

  test('should say Lichess is busy when it is asked too often', async () => {
    lichessGame.answersWith(lichess, 429);

    opensBoardIn(browserOf('Ryan_D'));

    expect(await unopenedGameNote.announces('Lichess is busy. Try again in a minute.')).toBeVisible();
  });

  test('should send Lichess no start in the minute after it was asked for the game too often', async () => {
    const asked = newGame.lichessStarts('Xe0KZgVJ');
    lichessGame.answersWith(lichess, 429);
    opensBoardIn(browserOf('Ryan_D'));
    await unopenedGameNote.announces('Lichess is busy. Try again in a minute.');
    await newGame.forOnePlayer();

    await newGame.starts();

    expect(await newGame.says('Lichess is busy. Try again in a minute.')).toBeVisible();
    expect(asked).toEqual([]);
  });

  test('should say there is no game there when Lichess has none', async () => {
    lichessGame.answersWith(lichess, 404);

    opensBoardIn(browserOf('Ryan_D'));

    expect(await unopenedGameNote.announces(notThere)).toBeVisible();
  });

  test('should tell another player whose game it is', async () => {
    opensBoardIn(browserOf('Ann', kept));

    expect(await unopenedGameNote.says(anothersSaid)).toBeVisible();
  });

  test('should not ask Lichess for another player’s game', async () => {
    const asked = lichessGame.answersWith(lichess, 404);

    opensBoardIn(browserOf('Ann', kept));

    await signIn.player('Ann');
    await unopenedGameNote.says(anothersSaid);
    expect(asked).toEqual([]);
  });

  test('should say the game is too fast to open here, and where it opens', async () => {
    lichessGame.answersWith(lichess, 400);

    opensBoardIn(browserOf('Ryan_D'));

    expect(await unopenedGameNote.announces('That game is too fast to open here. You can open it on Lichess.'))
      .toBeVisible();
  });

  test('should say the game is not the player’s when two others are playing it', async () => {
    const streams = lichessGame.streamsAt(lichess);
    opensBoardIn(browserOf('Ryan_D'));

    (await streams.live()).sends({
      ...lichessGame.full('', {opponent: lichessGame.person}), white: {id: 'sam', name: 'Sam'}
    });

    expect(await unopenedGameNote.announces(notThere)).toBeVisible();
  });

  test('should say the page opens only standard chess when the game did not start from the usual position', async () => {
    const streams = lichessGame.streamsAt(lichess);
    opensBoardIn(browserOf('Ryan_D'));

    (await streams.live()).sends({
      ...lichessGame.full(''),
      variant: {key: 'fromPosition', name: 'From Position'},
      initialFen: '4k3/8/8/8/8/8/8/4K3 w - - 0 1'
    });

    expect(await unopenedGameNote.announces(
      'That game is not standard chess from the usual start, so this page can’t open it.')).toBeVisible();
  });

  test('should say the game could not be read when Lichess’s answer does not decode', async () => {
    const streams = lichessGame.streamsAt(lichess);
    opensBoardIn(browserOf('Ryan_D'));

    (await streams.live()).sends({...lichessGame.full(''), state: 'nothing like a state'});

    expect(await unopenedGameNote.announces('That game could not be read.')).toBeVisible();
  });

  test('should close a game kept here when Lichess says it is not the player’s', async () => {
    lichessGame.answersWith(lichess, 404);

    opensBoardIn(browserOf('Ryan_D', kept));

    expect(await unopenedGameNote.announces(notThere)).toBeVisible();
  });

  test('should ask a signed-out player to sign in', async () => {
    signIn.gamesAt(board);

    expect(await unopenedGameNote.announces(signInFirst)).toBeVisible();
  });

  test('should tell someone signed out that the game is kept for the player who played it', async () => {
    const browser = signIn.siteBrowser();
    keptGames.writeTo(browser.tab(), kept);

    opensBoardIn(browser);

    expect(await unopenedGameNote.says(anothersSaid)).toBeVisible();
  });

  test('should leave the game for the plain dashboard when the player presses Sign out', async () => {
    const streams = lichessGame.streamsAt(lichess);
    opensBoardIn(browserOf('Ryan_D', kept));
    (await streams.live()).sends(lichessGame.full('e2e4 e7e5'));
    await waitFor(async () => expect(await chessGame.heard()).toBe('Your move.'));
    playersAccess.taken();
    await signIn.opensAccount();

    await signIn.signsOut();

    await chessDashboard.boardsHeading();
    expect(signIn.address()).toBe(Paths.games);
    expect(await unopenedGameNote.saysIfAny(signInFirst)).toBeNull();
  });

  test('should say the sign-in has ended, and whose game it is, when Lichess refuses it', async () => {
    lichessGame.answersWith(lichess, 401);

    opensBoardIn(browserOf('Ryan_D', kept));

    expect(await banners.says(signInEnded)).toBeVisible();
    expect(await unopenedGameNote.says(anothersSaid)).toBeVisible();
  });
});
