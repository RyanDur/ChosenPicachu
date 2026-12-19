import {render, screen, waitFor} from '@testing-library/react';
import {Paths} from '@navigation';
import {Page, ThePage} from '@page';
import {appAddress} from '@__test_support/address';
import {TestApp} from '@__test_support/TestApp';
import {site} from '@pages/__test_support/site';
import {GamesPage} from '../GamesPage';
import {chessBoard} from '../Chess/__test_support/chessBoard';
import {chessDashboard} from '../Chess/__test_support/chessDashboard';
import {chessReplay} from '../Chess/__test_support/chessReplay';
import {openAChessGame} from '../Chess/__test_support/openAChessGame';
import {fillTheRoomLeft} from '../Chess/__test_support/fillTheRoomLeft';
import {keptGames, KeptGame} from '../Chess/kept';

const kept = (): readonly KeptGame[] =>
  keptGames.readFrom(window).map(({games}) => games).orElse([]);

const blockedPage: Page = {
  addEventListener: () => undefined,
  removeEventListener: () => undefined,
  origin: '',
  location: {search: ''},
  get localStorage(): Storage {
    throw new DOMException('The operation is insecure.', 'SecurityError');
  }
};

const openWithStorageBlocked = (address = `${Paths.games}?games-board=new`): void => {
  render(<TestApp at={address} cameFrom={Paths.home}>
    <ThePage.Provider value={blockedPage}><GamesPage/></ThePage.Provider>
  </TestApp>);
};

const whitePlays = async (): Promise<void> => {
  await chessBoard.press('e2');
  await chessBoard.press('e4');
};

const blackAnswers = async (): Promise<void> => {
  await chessBoard.press('e7');
  await chessBoard.press('e5');
};

const goBackInAGameNotKept = async (): Promise<void> => {
  openWithStorageBlocked(Paths.games);
  await chessDashboard.starts();
  await whitePlays();
  await blackAnswers();
  await chessBoard.chooseFromTheMenu('White resigns');
  await chessReplay.presses('Back one move');
  await waitFor(() => expect(chessReplay.address()).toBe('?games-board=new&games-move=1'));
};

const removedElsewhere = (): void =>
  kept().forEach(({id}) => window.localStorage.removeItem(keptGames.keyOf(id)));

describe('keeping a chess game', () => {
  afterEach(() => {
    vi.useRealTimers();
    window.localStorage.clear();
  });

  test('should keep a game from its first move', async () => {
    openAChessGame();

    await whitePlays();

    expect(kept().map(({moves}) => moves)).toEqual([[{from: 'e2', to: 'e4'}]]);
  });

  test('should keep the same game on from its first move', async () => {
    openAChessGame();

    await whitePlays();
    await blackAnswers();

    expect(kept().map(({moves}) => moves)).toEqual([[{from: 'e2', to: 'e4'}, {from: 'e7', to: 'e5'}]]);
  });

  test('should leave the focus on the square just played when the game is first kept', async () => {
    openAChessGame();

    await whitePlays();

    expect(await chessBoard.square('e4')).toHaveFocus();
  });

  test('should take the players to the dashboard when they play on in a game that was removed', async () => {
    openAChessGame();
    await whitePlays();
    window.localStorage.clear();

    await blackAnswers();

    expect(await chessDashboard.says('That game is not kept in this browser.')).toBeVisible();
    expect(kept()).toEqual([]);
  });

  test('should not keep a game with no move played', async () => {
    openAChessGame();

    await chessBoard.press('e2');

    expect(kept()).toEqual([]);
  });

  test('should keep how the players ended a game', async () => {
    openAChessGame();
    await whitePlays();

    await chessBoard.chooseFromTheMenu('Black resigns');

    expect(kept().map(({ending}) => ending)).toEqual([{type: 'resigned', side: 'black'}]);
  });

  test('should list the game on the dashboard the players go back to', async () => {
    openAChessGame();
    await whitePlays();

    await chessBoard.followFromTheMenu('Back to the dashboard');

    expect(await chessDashboard.diagrams()).toEqual(['The board after 1 move']);
  });

  test('should keep a finished game when the players play again', async () => {
    vi.setSystemTime(new Date('2026-12-19T12:00:00.000Z'));
    openAChessGame();
    await whitePlays();
    await chessBoard.chooseFromTheMenu('Black resigns');

    vi.setSystemTime(new Date('2026-12-19T12:01:00.000Z'));
    await chessBoard.followFromTheMenu('Play again');
    await whitePlays();

    expect(kept().map(({ending}) => ending?.type)).toEqual([undefined, 'resigned']);
  });

  test('should set the board up again when the players play again and nothing is kept', async () => {
    openWithStorageBlocked();
    await whitePlays();
    await chessBoard.chooseFromTheMenu('Black resigns');

    await chessBoard.followFromTheMenu('Play again');

    expect(await chessBoard.turnSaid()).toBe('White to move');
    expect(await chessBoard.nameOf('e2')).toBe('e2, white pawn');
  });

  test('should set the board up again each time the players play again and nothing is kept', async () => {
    openWithStorageBlocked(Paths.games);
    await chessDashboard.starts();
    await chessBoard.chooseFromTheMenu('White resigns');
    await chessBoard.followFromTheMenu('Play again');
    await whitePlays();
    await chessBoard.chooseFromTheMenu('Black resigns');

    await chessBoard.followFromTheMenu('Play again');

    expect(await chessBoard.turnSaid()).toBe('White to move');
  });

  test('should leave a game that is not kept on the board when a player presses Games in the site menu', async () => {
    openWithStorageBlocked(Paths.games);
    await chessDashboard.starts();
    await whitePlays();

    await site.followRail('Games');

    expect(await chessBoard.nameOf('e4')).toBe('e4, white pawn');
  });

  test('should leave a game that is not kept on the board when a player presses Games and then goes Back', async () => {
    openWithStorageBlocked(Paths.games);
    await chessDashboard.starts();
    await whitePlays();

    await site.followRail('Games');
    await appAddress.back();

    expect(await chessBoard.nameOf('e4')).toBe('e4, white pawn');
  });

  test('should leave a game that is not kept on the board when the players go back through it', async () => {
    await goBackInAGameNotKept();

    expect(await chessReplay.title()).toBe('Moves 1 of 2');
  });

  test('should set the board up again when the players play again after going back and nothing is kept', async () => {
    await goBackInAGameNotKept();

    await chessBoard.followFromTheMenu('Play again');

    expect(await chessBoard.turnSaid()).toBe('White to move');
    expect(await chessBoard.nameOf('e2')).toBe('e2, white pawn');
  });

  test('should say beside the board that a blocked browser does not keep the game', async () => {
    openWithStorageBlocked();

    await whitePlays();

    expect(await chessBoard.resultSaid(
      'This browser does not let this site keep games, so this one is gone when you leave it.'
    )).toBeVisible();
  });

  test('should say beside the board that a full browser does not keep a game it never had room for', async () => {
    fillTheRoomLeft();
    openAChessGame();

    await whitePlays();
    await blackAnswers();

    expect(await chessBoard.resultSaid(
      'This browser has no more room, so this game is not kept. You can play on.'
    )).toBeVisible();
  });

  test('should say beside the board that a full browser keeps no more moves', async () => {
    openAChessGame();
    await whitePlays();
    fillTheRoomLeft();

    await blackAnswers();

    expect(await chessBoard.resultSaid(
      'This browser has no more room, so moves from here on are not kept. You can play on.'
    )).toBeVisible();
  });

  test('should tell a screen reader how a game ended and then that the browser is full', async () => {
    openAChessGame();
    await whitePlays();
    fillTheRoomLeft();

    await chessBoard.chooseFromTheMenu('Black resigns');

    expect(await chessBoard.heard()).toBe('Black resigned. White wins. ' +
      'This browser has no more room, so moves from here on are not kept. You can play on.');
  });

  test('should say nothing about a full browser once the game it stopped keeping is removed', async () => {
    openAChessGame();
    await whitePlays();
    fillTheRoomLeft();
    await blackAnswers();

    removedElsewhere();
    await chessBoard.press('d2');
    await chessBoard.press('d4');

    expect(await chessDashboard.says('That game is not kept in this browser.')).toBeVisible();
    expect(screen.queryByText(/This browser has no more room/)).not.toBeInTheDocument();
  });

  test('should tell a screen reader once, after the first move that is not kept', async () => {
    openWithStorageBlocked();

    await whitePlays();
    const afterTheFirst = await chessBoard.heard();
    await blackAnswers();

    expect(afterTheFirst).toBe('White pawn, e2 to e4. Black to move. ' +
      'This browser does not let this site keep games, so this one is gone when you leave it.');
    expect(await chessBoard.heard()).toBe('Black pawn, e7 to e5. White to move');
  });
});
