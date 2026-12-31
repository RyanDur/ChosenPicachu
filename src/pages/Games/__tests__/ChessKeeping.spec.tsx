import {render, waitFor} from '@testing-library/react';
import {Paths} from '@navigation';
import {readerTime} from '@page/pageTime/__test_support';
import type {Page} from '@page/pageWindow';
import {appAddress} from '@__test_support/appAddress';
import {FreshBrowser, freshBrowser} from '@__test_support/freshBrowser';
import {blockedStorage} from '@__test_support/blockedStorage';
import {TestApp} from '@__test_support/TestApp';
import {site} from '@pages/__test_support/site';
import {secondTab} from '../Chess/__test_support/secondTab';
import {chessGame} from '../Chess/ChessGame/__test_support/chessGame';
import {chessBoard} from '../Chess/ChessGame/ChessBoard/__test_support/chessBoard';
import {movesCard} from '../Chess/ChessGame/MovesCard/__test_support/movesCard';
import {moveList} from '../Chess/ChessGame/MovesCard/MoveList/__test_support/moveList';
import {promotionChoice} from '../Chess/ChessGame/PromotionChoice/__test_support/promotionChoice';
import {gameMenu} from '../Chess/gameMenu/GameMenu/__test_support/gameMenu';
import {chessDashboard} from '../Chess/ChessClub/ChessDashboard/__test_support/chessDashboard';
import {chessReplay} from '../Chess/ChessGame/MovesCard/__test_support/chessReplay';
import {openChessGame} from '../Chess/__test_support/openChessGame';
import {openWithStorageBlocked} from '../Chess/__test_support/openWithStorageBlocked';
import {unopenedGameNote} from '../Chess/boards/KeptBoards/__test_support/unopenedGameNote';
import {keptGames, KeptGame} from '../Chess/keptGames';

const keptIn = (page: Page): readonly KeptGame[] =>
  keptGames.readFrom(page).map(({games}) => games).orElse([]);

const removedElsewhere = (browser: FreshBrowser, page: Page): void =>
  keptIn(page).forEach(({id}) => browser.loses(keptGames.keyOf(id)));

const blackAnswers = async (): Promise<void> => {
  await chessBoard.press('e7');
  await chessBoard.press('e5');
};

const goBackInUnkeptGame = async (): Promise<void> => {
  openWithStorageBlocked(Paths.games);
  await chessDashboard.starts();
  await chessGame.whitePlays();
  await blackAnswers();
  await gameMenu.choose('White resigns');
  await chessReplay.presses('Back one move');
  await waitFor(() => expect(chessReplay.address()).toBe('?games-board=new&games-move=1'));
};

describe('keeping a chess game', () => {
  test('should keep a game from its first move', async () => {
    const page = freshBrowser().tab();
    openChessGame(page);

    await chessGame.whitePlays();

    expect(keptIn(page).map(({moves}) => moves)).toEqual([[{from: 'e2', to: 'e4'}]]);
  });

  test('should keep the same game on from its first move', async () => {
    const page = freshBrowser().tab();
    openChessGame(page);

    await chessGame.whitePlays();
    await blackAnswers();

    expect(keptIn(page).map(({moves}) => moves)).toEqual([[{from: 'e2', to: 'e4'}, {from: 'e7', to: 'e5'}]]);
  });

  test('should leave the focus on the square just played when the game is first kept', async () => {
    openChessGame();

    await chessGame.whitePlays();

    expect(await chessBoard.square('e4')).toHaveFocus();
  });

  test('should take the players to the dashboard when they play on in a game that was removed', async () => {
    const browser = freshBrowser();
    const page = browser.tab();
    openChessGame(page);
    await chessGame.whitePlays();
    removedElsewhere(browser, page);

    await blackAnswers();

    expect(await unopenedGameNote.says('That game is not kept in this browser.')).toBeVisible();
    expect(keptIn(page)).toEqual([]);
  });

  test('should not keep a game with no move played', async () => {
    const page = freshBrowser().tab();
    openChessGame(page);

    await chessBoard.press('e2');

    expect(keptIn(page)).toEqual([]);
  });

  test('should keep how the players ended a game', async () => {
    const page = freshBrowser().tab();
    openChessGame(page);
    await chessGame.whitePlays();

    await gameMenu.choose('Black resigns');

    expect(keptIn(page).map(({ending}) => ending)).toEqual([{type: 'resigned', side: 'black'}]);
  });

  test('should list the game on the dashboard the players go back to', async () => {
    openChessGame();
    await chessGame.whitePlays();

    await gameMenu.follow('Back to the dashboard');

    expect(await chessDashboard.diagrams()).toEqual(['The board after 1 move']);
  });

  test('should put a player who continues a game from the keyboard one Tab from its board', async () => {
    openChessGame();
    await chessGame.whitePlays();
    await gameMenu.follow('Back to the dashboard');
    await waitFor(() => expect(chessDashboard.playHeading()).toHaveFocus());

    await chessDashboard.continuesFirstByKeyboard();
    await waitFor(async () => expect(await chessGame.found()).toHaveFocus());
    await chessBoard.tabOut();

    expect(await chessBoard.square('e4')).toHaveFocus();
  });

  test('should keep a finished game when the players play again', async () => {
    const page = freshBrowser().tab();
    const {time, movesTo} = readerTime.heldIn('UTC', '2026-12-19T12:00:00Z');
    openChessGame(page, time);
    await chessGame.whitePlays();
    await gameMenu.choose('Black resigns');

    movesTo('2026-12-19T12:01:00Z');
    await gameMenu.follow('Play again');
    await chessGame.whitePlays();

    expect(keptIn(page).map(({ending}) => ending?.type)).toEqual([undefined, 'resigned']);
  });

  test('should set the board up again when the players play again and nothing is kept', async () => {
    openWithStorageBlocked();
    await chessGame.whitePlays();
    await gameMenu.choose('Black resigns');

    await gameMenu.follow('Play again');

    expect(await movesCard.turnSaid()).toBe('White to move');
    expect(await chessBoard.nameOf('e2')).toBe('e2, white pawn');
  });

  test('should set the board up again each time the players play again and nothing is kept', async () => {
    openWithStorageBlocked(Paths.games);
    await chessDashboard.starts();
    await gameMenu.choose('White resigns');
    await gameMenu.follow('Play again');
    await chessGame.whitePlays();
    await gameMenu.choose('Black resigns');

    await gameMenu.follow('Play again');

    expect(await movesCard.turnSaid()).toBe('White to move');
  });

  test('should leave a game that is not kept on the board when a player presses Games in the site menu', async () => {
    openWithStorageBlocked(Paths.games);
    await chessDashboard.starts();
    await chessGame.whitePlays();

    await site.followRail('Games');

    expect(await chessBoard.nameOf('e4')).toBe('e4, white pawn');
  });

  test('should leave a game that is not kept on the board when a player presses Games and then goes Back', async () => {
    openWithStorageBlocked(Paths.games);
    await chessDashboard.starts();
    await chessGame.whitePlays();

    await site.followRail('Games');
    await appAddress.back();

    expect(await chessBoard.nameOf('e4')).toBe('e4, white pawn');
  });

  test('should leave a game that is not kept on the board when the players go back through it', async () => {
    await goBackInUnkeptGame();

    expect(await chessReplay.heading()).toBe('Moves 1 of 2');
  });

  test('should set the board up again when the players play again after going back and nothing is kept', async () => {
    await goBackInUnkeptGame();

    await gameMenu.follow('Play again');

    expect(await movesCard.turnSaid()).toBe('White to move');
    expect(await chessBoard.nameOf('e2')).toBe('e2, white pawn');
  });

  test('should say beside the board that a blocked browser does not keep the game', async () => {
    openWithStorageBlocked();

    await chessGame.whitePlays();

    expect(await chessGame.said(
      'This browser does not let this site keep games, so this one is gone when you leave it.'
    )).toBeVisible();
  });

  test('should say beside the board that a full browser does not keep a game it never had room for', async () => {
    const browser = freshBrowser();
    browser.fillsUp();
    openChessGame(browser.tab());

    await chessGame.whitePlays();
    await blackAnswers();

    expect(await chessGame.said(
      'This browser has no more room, so this game is not kept. You can play on.'
    )).toBeVisible();
  });

  test('should say beside the board that a full browser keeps no more moves', async () => {
    const browser = freshBrowser();
    openChessGame(browser.tab());
    await chessGame.whitePlays();
    browser.fillsUp();

    await blackAnswers();

    expect(await chessGame.said(
      'This browser has no more room, so moves from here on are not kept. You can play on.'
    )).toBeVisible();
  });

  test('should tell a screen reader how a game ended and then that the browser is full', async () => {
    const browser = freshBrowser();
    openChessGame(browser.tab());
    await chessGame.whitePlays();
    browser.fillsUp();

    await gameMenu.choose('Black resigns');

    expect(await chessGame.heard()).toBe('Black resigned. White wins. ' +
      'This browser has no more room, so moves from here on are not kept. You can play on.');
  });

  test('should say nothing about a full browser once the game it stopped keeping is removed', async () => {
    const browser = freshBrowser();
    const page = browser.tab();
    openChessGame(page);
    await chessGame.whitePlays();
    browser.fillsUp();
    await blackAnswers();

    removedElsewhere(browser, page);
    await chessBoard.press('d2');
    await chessBoard.press('d4');

    expect(await unopenedGameNote.says('That game is not kept in this browser.')).toBeVisible();
    expect(chessGame.noMoreRoomSaidIfAny()).not.toBeInTheDocument();
  });

  test('should tell a screen reader once, after the first move that is not kept', async () => {
    openWithStorageBlocked();

    await chessGame.whitePlays();
    const heardAfterFirst = await chessGame.heard();
    await blackAnswers();

    expect(heardAfterFirst).toBe('White pawn, e2 to e4. Black to move. ' +
      'This browser does not let this site keep games, so this one is gone when you leave it.');
    expect(await chessGame.heard()).toBe('Black pawn, e7 to e5. White to move');
  });
});

describe('a chess game the players come back to with Back', () => {
  const resigned = 'White resigned. Black wins.';

  const returnsToResignedGame = async (): Promise<Page> => {
    const browser = freshBrowser();
    const page = browser.tab();
    openChessGame(page);
    await chessGame.whitePlays();
    await blackAnswers();
    await page.isLeftForAnotherPage();
    secondTab.changesGame(browser, game => ({...game, ending: {type: 'resigned', side: 'white'}}));
    await page.isBackAsItWasLeft();
    return page;
  };

  test('should show how it ended in another tab', async () => {
    await returnsToResignedGame();

    expect(await chessGame.said(resigned)).toBeVisible();
  });

  test('should keep the result when a player tries another move', async () => {
    const page = await returnsToResignedGame();

    await chessBoard.press('d2');
    await chessBoard.press('d4');

    expect(await chessGame.said(resigned)).toBeVisible();
    expect(keptIn(page).map(({moves, ending}) => ({moves: moves.length, ending})))
      .toEqual([{moves: 2, ending: {type: 'resigned', side: 'white'}}]);
  });

  test('should still hold the moves a full browser could not keep', async () => {
    const browser = freshBrowser();
    const page = browser.tab();
    openChessGame(page);
    await chessGame.whitePlays();
    browser.fillsUp();
    await blackAnswers();
    await page.isLeftForAnotherPage();

    await page.isBackAsItWasLeft();
    await chessBoard.press('d2');
    await chessBoard.press('d4');

    expect(await chessBoard.nameOf('d4')).toBe('d4, white pawn');
    expect(await chessBoard.nameOf('e5')).toBe('e5, black pawn');
  });

  test('should open as it stood when they go between two games with Back and Forward', async () => {
    render(<TestApp cameFrom={Paths.home} at={Paths.games} page={freshBrowser().tab()}/>);
    await chessDashboard.starts();
    await chessGame.whitePlays();
    await gameMenu.follow('Back to the dashboard');
    await chessDashboard.starts();
    await chessBoard.press('d2');
    await chessBoard.press('d4');
    await waitFor(async () => expect(await chessBoard.nameOf('d4')).toBe('d4, white pawn'));

    await appAddress.back();
    await appAddress.back();
    await waitFor(async () => expect(await chessBoard.nameOf('e4')).toBe('e4, white pawn'));
    await appAddress.forward();
    await appAddress.forward();

    await waitFor(async () => expect(await chessBoard.nameOf('d4')).toBe('d4, white pawn'));
  });

  test('should play on in a browser that blocks storage', async () => {
    const page = blockedStorage.altogether(freshBrowser().tab());
    openChessGame(page);
    await chessGame.whitePlays();
    await page.isLeftForAnotherPage();

    await page.isBackAsItWasLeft();
    await blackAnswers();

    expect(await chessBoard.nameOf('e4')).toBe('e4, white pawn');
    expect(await chessBoard.nameOf('e5')).toBe('e5, black pawn');
  });

  test('should be gone from the dashboard once another tab removed it', async () => {
    const browser = freshBrowser();
    const page = browser.tab();
    keptGames.writeTo(page, {type: 'local', id: 'one', lastPlayed: 1, moves: [{from: 'e2', to: 'e4'}]});
    render(<TestApp at={Paths.games} page={page}/>);
    expect(await chessDashboard.diagrams()).toEqual(['The board after 1 move']);
    await page.isLeftForAnotherPage();
    secondTab.removesGames(browser);

    await page.isBackAsItWasLeft();

    await waitFor(() => expect(chessDashboard.hasNoBoards()).toBe(true));
  });
});

describe('a chess game changed in another tab', () => {
  test('should leave a player on the move in the list they were on', async () => {
    const browser = freshBrowser();
    openChessGame(browser.tab());
    await chessGame.whitePlays();
    await blackAnswers();
    await moveList.tabInto();
    await moveList.key('Home');

    secondTab.changesGame(browser, game => ({...game, moves: [...game.moves, {from: 'g1', to: 'f3'}]}));

    expect(await moveList.onceListed('knight to f3, Nf3')).toBeVisible();
    expect(await moveList.named('pawn to e4, e4')).toHaveFocus();
    await moveList.key('ArrowRight');
    expect(await moveList.named('pawn to e5, e5')).toHaveFocus();
  });

  test('should no longer ask what a pawn becomes once it has ended', async () => {
    const browser = freshBrowser();
    openChessGame(browser.tab());
    await chessGame.bringPawnToLastRow();
    expect(promotionChoice.offers()).toContain('Queen');

    secondTab.changesGame(browser, game => ({...game, ending: {type: 'resigned', side: 'white'}}));

    expect(await chessGame.said('White resigned. Black wins.')).toBeVisible();
    expect(promotionChoice.ifAny()).toBeNull();
  });
});
