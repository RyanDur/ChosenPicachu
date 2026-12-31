import {waitFor} from '@testing-library/react';
import {Paths} from '@navigation';
import {appAddress} from '@__test_support/appAddress';
import {FreshBrowser} from '@__test_support/freshBrowser';
import {playersAccess} from '@components/lichess/__test_support';
import {chessGame} from '../../../ChessGame/__test_support/chessGame';
import {chessBoard} from '../../../ChessGame/ChessBoard/__test_support/chessBoard';
import {chessDashboard} from '../../../ChessClub/ChessDashboard/__test_support/chessDashboard';
import {signIn} from '../../../seat/__test_support/signIn';
import {unopenedGameNote} from '../__test_support/unopenedGameNote';
import {KeptGame, keptGames} from '../../../keptGames';
import {newGame} from '../../../newGame/NewGame/__test_support/newGame';

const oneMoveGame: KeptGame = {type: 'local', id: 'one', lastPlayed: 1, moves: [{from: 'e2', to: 'e4'}]};

const twoMoveGame: KeptGame = {...oneMoveGame, id: 'two', moves: [...oneMoveGame.moves, {from: 'e7', to: 'e5'}]};

const boardPage = `${Paths.games}?games-board=one#chess-game`;

const anothersSaid = 'That game is kept for the player who played it. Sign in as that player to open it.';

const browserHolding = (...games: readonly KeptGame[]): FreshBrowser => {
  const browser = signIn.siteBrowser();
  games.forEach(game => keptGames.writeTo(browser.tab(), game));
  return browser;
};

const opensAs = (player: string, browser: FreshBrowser, at: string) => {
  signIn.keptByAnotherTab({browser}, player, 'lio_madeUp');
  return signIn.gamesAt(at, signIn.asItIs, browser);
};

const opensSignedOut = (browser: FreshBrowser, at: string) => signIn.gamesAt(at, signIn.asItIs, browser);

const ownersIn = (browser: FreshBrowser): readonly (string | undefined)[] =>
  keptGames.readFrom(browser.tab()).map(({games}) => games.map(({owner}) => owner)).orElse([]);

describe('whose a kept chess game is', () => {
  test('should be the signed-in player’s when they play its first move', async () => {
    const browser = signIn.siteBrowser();
    opensAs('Ryan_D', browser, `${Paths.games}?games-board=new#chess-game`);

    await chessGame.whitePlays();

    expect(ownersIn(browser)).toEqual(['Ryan_D']);
  });

  test('should list a game to its owner', async () => {
    opensAs('Ryan_D', browserHolding({...oneMoveGame, owner: 'Ryan_D'}), Paths.games);

    expect(await chessDashboard.diagrams('Your boards')).toEqual(['The board after 1 move']);
  });

  test('should list a player’s own games above the anonymous ones', async () => {
    opensAs('Ryan_D', browserHolding(oneMoveGame, {...twoMoveGame, owner: 'Ryan_D'}), Paths.games);

    expect(await chessDashboard.diagrams('Your boards')).toEqual(['The board after 2 moves']);
    expect(await chessDashboard.diagrams('Anonymous boards on this browser')).toEqual(['The board after 1 move']);
    expect(await chessDashboard.headings()).toEqual([
      'Boards', 'Your boards', 'White against Black', 'Anonymous boards on this browser', 'White against Black'
    ]);
  });

  test('should say before a game that it is kept in the signed-in player’s boards', async () => {
    opensAs('Ryan_D', signIn.siteBrowser(), Paths.games);

    expect(await newGame.says('Both players share this screen. The game is kept in your boards.')).toBeVisible();
  });

  test('should offer no list of one’s own while signed out', async () => {
    opensSignedOut(browserHolding(oneMoveGame), Paths.games);

    expect(await chessDashboard.headings())
      .toEqual(['Boards', 'Anonymous boards on this browser', 'White against Black']);
  });

  test('should take names that differ only in their capitals for one player', async () => {
    opensAs('Ryan_D', browserHolding({...oneMoveGame, owner: 'ryan_d'}), boardPage);

    expect(await chessBoard.nameOf('e4')).toBe('e4, white pawn');
  });

  test('should not list a game to another player', async () => {
    opensAs('Grace', browserHolding({...oneMoveGame, owner: 'Ryan_D'}), Paths.games);
    await chessDashboard.boardsHeading();

    expect(chessDashboard.hasNoBoards()).toBe(true);
  });

  test('should not list a player’s game to someone signed out', async () => {
    opensSignedOut(browserHolding({...oneMoveGame, owner: 'Ryan_D'}), Paths.games);
    await chessDashboard.boardsHeading();

    expect(chessDashboard.hasNoBoards()).toBe(true);
  });

  test('should tell another player at its address that it is kept for the one who played it', async () => {
    opensAs('Grace', browserHolding({...oneMoveGame, owner: 'Ryan_D'}), boardPage);

    expect(await unopenedGameNote.says(anothersSaid)).toBeVisible();
  });

  test('should open an anonymous game to a signed-in player', async () => {
    opensAs('Ryan_D', browserHolding(oneMoveGame), boardPage);

    expect(await chessBoard.nameOf('e4')).toBe('e4, white pawn');
  });

  test('should leave an anonymous game on the board, still nobody’s, when its player signs in', async () => {
    const browser = browserHolding(oneMoveGame);
    opensSignedOut(browser, boardPage);
    await chessBoard.nameOf('e4');

    signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_madeUp');
    await signIn.player('Ryan_D');
    await chessBoard.press('e7');
    await chessBoard.press('e5');

    expect(await chessBoard.nameOf('e5')).toBe('e5, black pawn');
    expect(ownersIn(browser)).toEqual([undefined]);
  });

  test('should close a player’s game when they sign out in another tab, and keep its address', async () => {
    const browser = browserHolding({...oneMoveGame, owner: 'Ryan_D'});
    opensAs('Ryan_D', browser, boardPage);
    await chessBoard.nameOf('e4');

    signIn.signsOutInAnotherTab({browser});

    expect(await unopenedGameNote.says(anothersSaid)).toBeVisible();
    expect(signIn.address()).toBe(boardPage);
  });

  test('should leave a player’s game for the plain dashboard when they press Sign out', async () => {
    opensAs('Ryan_D', browserHolding({...oneMoveGame, owner: 'Ryan_D'}), boardPage);
    playersAccess.taken();
    await signIn.opensAccount();

    await signIn.signsOut();

    await chessDashboard.boardsHeading();
    expect(signIn.address()).toBe(Paths.games);
    expect(await unopenedGameNote.saysIfAny(anothersSaid)).toBeNull();
  });

  test('should put the focus on Sign in when a player signs out of their own game', async () => {
    opensAs('Ryan_D', browserHolding({...oneMoveGame, owner: 'Ryan_D'}), boardPage);
    playersAccess.taken();
    await signIn.opensAccount();

    await signIn.signsOut();

    await chessDashboard.boardsHeading();
    expect(await signIn.opener()).toHaveFocus();
  });

  test('should stay at a player’s game, and say whose it is, when they go Back to it after signing out on the dashboard', async () => {
    const browser = browserHolding({...oneMoveGame, owner: 'Ryan_D'});
    signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_madeUp');
    signIn.gamesAfter(boardPage, Paths.games, browser);
    playersAccess.taken();
    await signIn.opensAccount();
    await signIn.signsOut();
    await signIn.opener();

    await appAddress.back();

    expect(await unopenedGameNote.says(anothersSaid)).toBeVisible();
    expect(signIn.address()).toBe(boardPage);
  });

  test('should go on keeping a player’s game when they press Sign out', async () => {
    const browser = browserHolding({...oneMoveGame, owner: 'Ryan_D'});
    opensAs('Ryan_D', browser, boardPage);
    playersAccess.taken();
    await signIn.opensAccount();

    await signIn.signsOut();

    await chessDashboard.boardsHeading();
    expect(ownersIn(browser)).toEqual(['Ryan_D']);
  });

  test('should leave a player’s game for the plain dashboard before they go on to Lichess to sign out there', async () => {
    const {leftFor} = opensAs('Ryan_D', browserHolding({...oneMoveGame, owner: 'Ryan_D'}), boardPage);
    playersAccess.taken();
    await signIn.opensAccount();

    await signIn.signsOutOfBoth();

    await waitFor(() => expect(leftFor()).toHaveLength(1));
    expect(signIn.address()).toBe(Paths.games);
  });

  test('should stay at another player’s game, and go on saying whose it is, when someone else presses Sign out', async () => {
    opensAs('Grace', browserHolding({...oneMoveGame, owner: 'Ryan_D'}), boardPage);
    playersAccess.taken();
    await signIn.opensAccount('Grace');

    await signIn.signsOut();

    await signIn.opener();
    expect(signIn.address()).toBe(boardPage);
    expect(await unopenedGameNote.says(anothersSaid)).toBeVisible();
  });

  test('should leave an anonymous game on the board when a player presses Sign out', async () => {
    opensAs('Ryan_D', browserHolding(oneMoveGame), boardPage);
    playersAccess.taken();
    await signIn.opensAccount();

    await signIn.signsOut();

    await signIn.opener();
    expect(await chessBoard.nameOf('e4')).toBe('e4, white pawn');
    expect(signIn.address()).toBe(boardPage);
  });

  test('should open a player’s game where it was once they sign in again', async () => {
    const browser = browserHolding({...oneMoveGame, owner: 'Ryan_D'});
    opensSignedOut(browser, boardPage);
    await unopenedGameNote.says(anothersSaid);

    signIn.keptByAnotherTab({browser}, 'Ryan_D', 'lio_madeUp');

    expect(await chessBoard.nameOf('e4')).toBe('e4, white pawn');
  });
});
