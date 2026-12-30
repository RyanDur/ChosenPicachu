import {render, waitFor} from '@testing-library/react';
import {Paths} from '@navigation';
import type {Page} from '@page/pageWindow';
import {appAddress} from '@__test_support/address';
import {FreshBrowser, freshBrowser} from '@__test_support/freshBrowser';
import {storageRefused} from '@__test_support/storageRefused';
import {TestApp} from '@__test_support/TestApp';
import {site} from '@pages/__test_support/site';
import {anotherTab} from '../Chess/__test_support/anotherTab';
import {chessGame} from '../Chess/ChessGame/__test_support/chessGame';
import {chessDashboard} from '../Chess/ChessClub/ChessDashboard/__test_support/chessDashboard';
import {chessReplay} from '../Chess/ChessGame/MovesCard/__test_support/chessReplay';
import {openAChessGame} from '../Chess/__test_support/openAChessGame';
import {openWithStorageBlocked} from '../Chess/__test_support/openWithStorageBlocked';
import {keptGames, KeptGame} from '../Chess/keptGames';

const keptIn = (page: Page): readonly KeptGame[] =>
  keptGames.readFrom(page).map(({games}) => games).orElse([]);

const removedElsewhere = (browser: FreshBrowser, page: Page): void =>
  keptIn(page).forEach(({id}) => browser.loses(keptGames.keyOf(id)));

const blackAnswers = async (): Promise<void> => {
  await chessGame.press('e7');
  await chessGame.press('e5');
};

const goBackInAGameNotKept = async (): Promise<void> => {
  openWithStorageBlocked(Paths.games);
  await chessDashboard.starts();
  await chessGame.whitePlays();
  await blackAnswers();
  await chessGame.chooseFromTheMenu('White resigns');
  await chessReplay.presses('Back one move');
  await waitFor(() => expect(chessReplay.address()).toBe('?games-board=new&games-move=1'));
};

describe('keeping a chess game', () => {
  afterEach(() => vi.useRealTimers());

  test('should keep a game from its first move', async () => {
    const page = freshBrowser().tab();
    openAChessGame(page);

    await chessGame.whitePlays();

    expect(keptIn(page).map(({moves}) => moves)).toEqual([[{from: 'e2', to: 'e4'}]]);
  });

  test('should keep the same game on from its first move', async () => {
    const page = freshBrowser().tab();
    openAChessGame(page);

    await chessGame.whitePlays();
    await blackAnswers();

    expect(keptIn(page).map(({moves}) => moves)).toEqual([[{from: 'e2', to: 'e4'}, {from: 'e7', to: 'e5'}]]);
  });

  test('should leave the focus on the square just played when the game is first kept', async () => {
    openAChessGame();

    await chessGame.whitePlays();

    expect(await chessGame.square('e4')).toHaveFocus();
  });

  test('should take the players to the dashboard when they play on in a game that was removed', async () => {
    const browser = freshBrowser();
    const page = browser.tab();
    openAChessGame(page);
    await chessGame.whitePlays();
    removedElsewhere(browser, page);

    await blackAnswers();

    expect(await chessDashboard.says('That game is not kept in this browser.')).toBeVisible();
    expect(keptIn(page)).toEqual([]);
  });

  test('should not keep a game with no move played', async () => {
    const page = freshBrowser().tab();
    openAChessGame(page);

    await chessGame.press('e2');

    expect(keptIn(page)).toEqual([]);
  });

  test('should keep how the players ended a game', async () => {
    const page = freshBrowser().tab();
    openAChessGame(page);
    await chessGame.whitePlays();

    await chessGame.chooseFromTheMenu('Black resigns');

    expect(keptIn(page).map(({ending}) => ending)).toEqual([{type: 'resigned', side: 'black'}]);
  });

  test('should list the game on the dashboard the players go back to', async () => {
    openAChessGame();
    await chessGame.whitePlays();

    await chessGame.followFromTheMenu('Back to the dashboard');

    expect(await chessDashboard.diagrams()).toEqual(['The board after 1 move']);
  });

  test('should put a player who continues a game from the keyboard one Tab from its board', async () => {
    openAChessGame();
    await chessGame.whitePlays();
    await chessGame.followFromTheMenu('Back to the dashboard');
    await waitFor(() => expect(chessDashboard.playHeading()).toHaveFocus());

    await chessDashboard.continuesTheFirstByKeyboard();
    await waitFor(async () => expect(await chessGame.gameFound()).toHaveFocus());
    await chessGame.tabOut();

    expect(await chessGame.square('e4')).toHaveFocus();
  });

  test('should keep a finished game when the players play again', async () => {
    const page = freshBrowser().tab();
    vi.setSystemTime(new Date('2026-12-19T12:00:00.000Z'));
    openAChessGame(page);
    await chessGame.whitePlays();
    await chessGame.chooseFromTheMenu('Black resigns');

    vi.setSystemTime(new Date('2026-12-19T12:01:00.000Z'));
    await chessGame.followFromTheMenu('Play again');
    await chessGame.whitePlays();

    expect(keptIn(page).map(({ending}) => ending?.type)).toEqual([undefined, 'resigned']);
  });

  test('should set the board up again when the players play again and nothing is kept', async () => {
    openWithStorageBlocked();
    await chessGame.whitePlays();
    await chessGame.chooseFromTheMenu('Black resigns');

    await chessGame.followFromTheMenu('Play again');

    expect(await chessGame.turnSaid()).toBe('White to move');
    expect(await chessGame.nameOf('e2')).toBe('e2, white pawn');
  });

  test('should set the board up again each time the players play again and nothing is kept', async () => {
    openWithStorageBlocked(Paths.games);
    await chessDashboard.starts();
    await chessGame.chooseFromTheMenu('White resigns');
    await chessGame.followFromTheMenu('Play again');
    await chessGame.whitePlays();
    await chessGame.chooseFromTheMenu('Black resigns');

    await chessGame.followFromTheMenu('Play again');

    expect(await chessGame.turnSaid()).toBe('White to move');
  });

  test('should leave a game that is not kept on the board when a player presses Games in the site menu', async () => {
    openWithStorageBlocked(Paths.games);
    await chessDashboard.starts();
    await chessGame.whitePlays();

    await site.followRail('Games');

    expect(await chessGame.nameOf('e4')).toBe('e4, white pawn');
  });

  test('should leave a game that is not kept on the board when a player presses Games and then goes Back', async () => {
    openWithStorageBlocked(Paths.games);
    await chessDashboard.starts();
    await chessGame.whitePlays();

    await site.followRail('Games');
    await appAddress.back();

    expect(await chessGame.nameOf('e4')).toBe('e4, white pawn');
  });

  test('should leave a game that is not kept on the board when the players go back through it', async () => {
    await goBackInAGameNotKept();

    expect(await chessReplay.heading()).toBe('Moves 1 of 2');
  });

  test('should set the board up again when the players play again after going back and nothing is kept', async () => {
    await goBackInAGameNotKept();

    await chessGame.followFromTheMenu('Play again');

    expect(await chessGame.turnSaid()).toBe('White to move');
    expect(await chessGame.nameOf('e2')).toBe('e2, white pawn');
  });

  test('should say beside the board that a blocked browser does not keep the game', async () => {
    openWithStorageBlocked();

    await chessGame.whitePlays();

    expect(await chessGame.resultSaid(
      'This browser does not let this site keep games, so this one is gone when you leave it.'
    )).toBeVisible();
  });

  test('should say beside the board that a full browser does not keep a game it never had room for', async () => {
    const browser = freshBrowser();
    browser.fillsUp();
    openAChessGame(browser.tab());

    await chessGame.whitePlays();
    await blackAnswers();

    expect(await chessGame.resultSaid(
      'This browser has no more room, so this game is not kept. You can play on.'
    )).toBeVisible();
  });

  test('should say beside the board that a full browser keeps no more moves', async () => {
    const browser = freshBrowser();
    openAChessGame(browser.tab());
    await chessGame.whitePlays();
    browser.fillsUp();

    await blackAnswers();

    expect(await chessGame.resultSaid(
      'This browser has no more room, so moves from here on are not kept. You can play on.'
    )).toBeVisible();
  });

  test('should tell a screen reader how a game ended and then that the browser is full', async () => {
    const browser = freshBrowser();
    openAChessGame(browser.tab());
    await chessGame.whitePlays();
    browser.fillsUp();

    await chessGame.chooseFromTheMenu('Black resigns');

    expect(await chessGame.heard()).toBe('Black resigned. White wins. ' +
      'This browser has no more room, so moves from here on are not kept. You can play on.');
  });

  test('should say nothing about a full browser once the game it stopped keeping is removed', async () => {
    const browser = freshBrowser();
    const page = browser.tab();
    openAChessGame(page);
    await chessGame.whitePlays();
    browser.fillsUp();
    await blackAnswers();

    removedElsewhere(browser, page);
    await chessGame.press('d2');
    await chessGame.press('d4');

    expect(await chessDashboard.says('That game is not kept in this browser.')).toBeVisible();
    expect(chessGame.noMoreRoomSaidIfAny()).not.toBeInTheDocument();
  });

  test('should tell a screen reader once, after the first move that is not kept', async () => {
    openWithStorageBlocked();

    await chessGame.whitePlays();
    const afterTheFirst = await chessGame.heard();
    await blackAnswers();

    expect(afterTheFirst).toBe('White pawn, e2 to e4. Black to move. ' +
      'This browser does not let this site keep games, so this one is gone when you leave it.');
    expect(await chessGame.heard()).toBe('Black pawn, e7 to e5. White to move');
  });
});

describe('a chess game the players come back to with Back', () => {
  const resigned = 'White resigned. Black wins.';

  const comesBackToAGameResignedElsewhere = async (): Promise<Page> => {
    const browser = freshBrowser();
    const page = browser.tab();
    openAChessGame(page);
    await chessGame.whitePlays();
    await blackAnswers();
    await page.isLeftForAnotherPage();
    anotherTab.changesTheGame(browser, game => ({...game, ending: {type: 'resigned', side: 'white'}}));
    await page.isBackAsItWasLeft();
    return page;
  };

  test('should show how it ended in another tab', async () => {
    await comesBackToAGameResignedElsewhere();

    expect(await chessGame.resultSaid(resigned)).toBeVisible();
  });

  test('should keep the result when a player tries another move', async () => {
    const page = await comesBackToAGameResignedElsewhere();

    await chessGame.press('d2');
    await chessGame.press('d4');

    expect(await chessGame.resultSaid(resigned)).toBeVisible();
    expect(keptIn(page).map(({moves, ending}) => ({moves: moves.length, ending})))
      .toEqual([{moves: 2, ending: {type: 'resigned', side: 'white'}}]);
  });

  test('should still hold the moves a full browser could not keep', async () => {
    const browser = freshBrowser();
    const page = browser.tab();
    openAChessGame(page);
    await chessGame.whitePlays();
    browser.fillsUp();
    await blackAnswers();
    await page.isLeftForAnotherPage();

    await page.isBackAsItWasLeft();
    await chessGame.press('d2');
    await chessGame.press('d4');

    expect(await chessGame.nameOf('d4')).toBe('d4, white pawn');
    expect(await chessGame.nameOf('e5')).toBe('e5, black pawn');
  });

  test('should open as it stood when they go between two games with Back and Forward', async () => {
    render(<TestApp cameFrom={Paths.home} at={Paths.games} page={freshBrowser().tab()}/>);
    await chessDashboard.starts();
    await chessGame.whitePlays();
    await chessGame.followFromTheMenu('Back to the dashboard');
    await chessDashboard.starts();
    await chessGame.press('d2');
    await chessGame.press('d4');
    await waitFor(async () => expect(await chessGame.nameOf('d4')).toBe('d4, white pawn'));

    await appAddress.back();
    await appAddress.back();
    await waitFor(async () => expect(await chessGame.nameOf('e4')).toBe('e4, white pawn'));
    await appAddress.forward();
    await appAddress.forward();

    await waitFor(async () => expect(await chessGame.nameOf('d4')).toBe('d4, white pawn'));
  });

  test('should play on in a browser that blocks storage', async () => {
    const page = storageRefused.altogether(freshBrowser().tab());
    openAChessGame(page);
    await chessGame.whitePlays();
    await page.isLeftForAnotherPage();

    await page.isBackAsItWasLeft();
    await blackAnswers();

    expect(await chessGame.nameOf('e4')).toBe('e4, white pawn');
    expect(await chessGame.nameOf('e5')).toBe('e5, black pawn');
  });

  test('should be gone from the dashboard once another tab removed it', async () => {
    const browser = freshBrowser();
    const page = browser.tab();
    keptGames.writeTo(page, {type: 'local', id: 'one', lastPlayed: 1, moves: [{from: 'e2', to: 'e4'}]});
    render(<TestApp at={Paths.games} page={page}/>);
    expect(await chessDashboard.diagrams()).toEqual(['The board after 1 move']);
    await page.isLeftForAnotherPage();
    anotherTab.removesTheGames(browser);

    await page.isBackAsItWasLeft();

    await waitFor(() => expect(chessDashboard.hasNoBoards()).toBe(true));
  });
});

describe('a chess game changed in another tab', () => {
  test('should leave a player on the move in the list they were on', async () => {
    const browser = freshBrowser();
    openAChessGame(browser.tab());
    await chessGame.whitePlays();
    await blackAnswers();
    await chessGame.tabIntoTheMoves();
    await chessGame.moveKey('Home');

    anotherTab.changesTheGame(browser, game => ({...game, moves: [...game.moves, {from: 'g1', to: 'f3'}]}));

    expect(await chessGame.playedMoveOnceListed('knight to f3, Nf3')).toBeVisible();
    expect(await chessGame.playedMove('pawn to e4, e4')).toHaveFocus();
    await chessGame.moveKey('ArrowRight');
    expect(await chessGame.playedMove('pawn to e5, e5')).toHaveFocus();
  });

  test('should no longer ask what a pawn becomes once it has ended', async () => {
    const browser = freshBrowser();
    openAChessGame(browser.tab());
    await chessGame.bringAPawnToTheLastRow();
    expect(chessGame.promotionOffers()).toContain('Queen');

    anotherTab.changesTheGame(browser, game => ({...game, ending: {type: 'resigned', side: 'white'}}));

    expect(await chessGame.resultSaid('White resigned. Black wins.')).toBeVisible();
    expect(chessGame.promotionIfAny()).toBeNull();
  });
});
