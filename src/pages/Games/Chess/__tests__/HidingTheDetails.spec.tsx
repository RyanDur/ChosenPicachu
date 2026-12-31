import {render} from '@testing-library/react';
import {Paths} from '@navigation';
import {freshBrowser} from '@__test_support/freshBrowser';
import {TestApp} from '@__test_support/TestApp';
import {appAddress} from '@__test_support/appAddress';
import {chessGame} from '../ChessGame/__test_support/chessGame';
import {chessBoard} from '../ChessGame/ChessBoard/__test_support/chessBoard';
import {chessSides} from '../ChessGame/ChessSides/__test_support/chessSides';
import {movesCard} from '../ChessGame/MovesCard/__test_support/movesCard';
import {gameMenu} from '../gameMenu/GameMenu/__test_support/gameMenu';
import {chessDashboard} from '../ChessClub/ChessDashboard/__test_support/chessDashboard';
import {movesCardFold} from '../ChessClub/__test_support/movesCardFold';
import {chessReplay} from '../ChessGame/MovesCard/__test_support/chessReplay';
import {stepPauseWaitMilliseconds} from '../ChessGame/MovesCard/__test_support/stepPauseWaitMilliseconds';
import {openWithStorageBlocked} from '../__test_support/openWithStorageBlocked';
import {newGame} from '../newGame/NewGame/__test_support/newGame';

const open = (query: string, page = freshBrowser().tab()): void => {
  render(<TestApp at={`${Paths.games}${query}`} page={page}/>);
};

describe('hiding the details of a chess game', () => {
  test('should offer to hide the details, said as expanded, beside a game', async () => {
    open('?games-board=new');

    expect(await movesCardFold.hideButton()).toBeVisible();
  });

  test('should lead on by one Tab from that button to e2 on the board', async () => {
    open('?games-board=new');

    await movesCardFold.tabsOnFromHiding();

    expect(await chessBoard.square('e2')).toHaveFocus();
  });

  test('should say the button controls what holds the Moves card', async () => {
    open('?games-board=new');

    expect(await movesCardFold.panelControlled()).toContainElement(await movesCard.found());
  });

  test('should offer to show the details, with the focus still there, once they are hidden', async () => {
    open('?games-board=new');

    await movesCardFold.hides();

    expect(await movesCardFold.showButton()).toHaveFocus();
  });

  test('should offer to hide the details again once they are shown', async () => {
    open('?games-board=new&games-details=hidden');

    await movesCardFold.shows();

    expect(await movesCardFold.hideButton()).toHaveFocus();
  });

  test('should close an open Game menu when they are hidden from the keyboard', async () => {
    open('?games-board=new');
    await gameMenu.open();
    expect(gameMenu.choiceOnShow('Agree a draw')).toBeVisible();

    await movesCardFold.hidesByKeyboard();
    await movesCardFold.showsByKeyboard();

    expect(await movesCardFold.hideButton()).toBeVisible();
    expect(gameMenu.choiceOnShowIfAny('Agree a draw')).toBeNull();
  });

  test('should write the choice to the address', async () => {
    open('?games-board=new');

    await movesCardFold.hides();

    expect(appAddress.shown()).toContain('games-details=hidden');
  });

  test('should open a game with its details hidden when the address says so', async () => {
    open('?games-board=new&games-details=hidden');

    expect(await movesCardFold.showButton()).toBeVisible();
  });

  test('should keep a piece picked up when the details are hidden before the first move', async () => {
    open('?games-board=new');
    await chessBoard.press('e2');

    await movesCardFold.hides();

    expect(await chessBoard.nameOf('e2')).toBe('e2, white pawn, picked up');
  });

  test('should play on in a game the browser does not keep when the details are hidden', async () => {
    openWithStorageBlocked(Paths.games);
    await chessDashboard.starts();
    await chessGame.whitePlays();

    await movesCardFold.hides();

    expect(await chessBoard.nameOf('e4')).toBe('e4, white pawn');
  });

  test('should leave a game the browser does not keep on the board when Back shows the details again', async () => {
    openWithStorageBlocked(Paths.games);
    await chessDashboard.starts();
    await chessGame.whitePlays();
    await movesCardFold.hides();

    await appAddress.back();

    expect(await movesCardFold.hideButton()).toBeVisible();
    expect(await chessBoard.nameOf('e4')).toBe('e4, white pawn');
  });

  test('should keep the move the board went back to when the details are hidden at once', async () => {
    const {passes} = chessReplay.opensFinished();
    await chessReplay.presses('Back one move');

    await movesCardFold.hides();
    await passes(stepPauseWaitMilliseconds);

    expect(await chessReplay.heading()).toBe('Moves 3 of 4');
    expect(chessReplay.address()).toContain('games-move=3');
  });

  test('should not offer to hide anything on the dashboard', async () => {
    open('?games-details=hidden');

    await newGame.says('Both players share this screen. The game is kept as an anonymous board. ' +
      'Sign in first to keep it as yours.');

    expect(movesCardFold.offered()).toEqual([]);
  });

  test('should open the next game the way the player left the last one', async () => {
    open('?games-details=hidden');

    await chessDashboard.starts();

    expect(await movesCardFold.showButton()).toBeVisible();
  });
});

describe('the result of a game whose details are hidden', () => {
  test('should stand beside the side that gave checkmate', async () => {
    open('?games-board=new&games-details=hidden');

    await chessGame.givesMateAsBlack();

    expect(await chessSides.read()).toEqual(['White', 'Black wins']);
  });

  test('should stand beside the side that did not resign', async () => {
    open('?games-board=new');
    await chessGame.whitePlays();
    await gameMenu.choose('Black resigns');

    await movesCardFold.hides();

    expect(await chessSides.read()).toEqual(['White wins', 'Black']);
  });

  test('should stand beside both sides after a draw the players agreed', async () => {
    open('?games-board=new');
    await gameMenu.choose('Agree a draw');

    await movesCardFold.hides();

    expect(await chessSides.read()).toEqual(['White draw', 'Black draw']);
  });

  test('should stand beside both sides after a draw a player claimed', async () => {
    open('?games-board=new');
    await chessGame.bringPositionUpThreeTimes();
    await gameMenu.choose('Claim a draw');

    await movesCardFold.hides();

    expect(await chessSides.read()).toEqual(['White draw', 'Black draw']);
  });

  test('should stand beside both sides after a draw the board brought', async () => {
    chessReplay.opensBeforeFifthRepetition('&games-details=hidden');

    await chessBoard.pressInTurn('f6', 'g8');

    expect(await chessSides.read()).toEqual(['White draw', 'Black draw']);
  });

  test('should leave the names alone while the card says it', async () => {
    open('?games-board=new');

    await gameMenu.choose('Agree a draw');

    expect(await chessSides.read()).toEqual(['White', 'Black']);
  });

  test('should leave the names once the details are shown again', async () => {
    open('?games-board=new&games-details=hidden');
    await chessGame.givesMateAsBlack();

    await movesCardFold.shows();

    expect(await chessSides.read()).toEqual(['White', 'Black']);
  });

  test('should stand while the board shows an earlier move', async () => {
    chessReplay.opensFinished('&games-move=1&games-details=hidden');

    expect(await chessSides.read()).toEqual(['White', 'Black wins']);
  });

  test('should not be there while the game goes on', async () => {
    open('?games-board=new&games-details=hidden');

    await chessGame.whitePlays();

    expect(await chessSides.read()).toEqual(['White', 'Black to move']);
  });

  test('should be told to a screen reader with the move that ended the game', async () => {
    open('?games-board=new&games-details=hidden');

    await chessGame.givesMateAsBlack();

    expect(await chessGame.heard()).toBe('Black queen, d8 to h4. Checkmate. Black wins.');
  });
});

describe('what the Moves card says, while the details are hidden', () => {
  const claim = 'This position has come up three times. Either player can claim a draw from the Game menu.';
  const gone = 'This browser does not let this site keep games, so this one is gone when you leave it.';

  test('should say how to reach the menu a draw is claimed from', async () => {
    open('?games-board=new&games-details=hidden');

    await chessGame.bringPositionUpThreeTimes();

    expect(await chessGame.saidUnderBoard()).toEqual([`${claim} Show the details to reach it.`]);
  });

  test('should tell a screen reader of the claim before the words about keeping, when one move brings both', async () => {
    const browser = freshBrowser();
    open('?games-board=new&games-details=hidden', browser.tab());
    await chessBoard.pressInTurn('g1', 'f3', 'g8', 'f6', 'f3', 'g1', 'f6', 'g8', 'g1', 'f3', 'g8', 'f6', 'f3', 'g1');
    browser.fillsUp();

    await chessBoard.pressInTurn('f6', 'g8');

    expect(await chessGame.heard()).toBe(
      `Black knight, f6 to g8. White to move. ${claim} ` +
      'This browser has no more room, so moves from here on are not kept. You can play on.'
    );
  });

  test('should leave what a screen reader heard as it was when the details are hidden after the claim', async () => {
    open('?games-board=new');
    await chessGame.bringPositionUpThreeTimes();

    await movesCardFold.hides();

    expect(await chessGame.heard()).toBe(`Black knight, f6 to g8. White to move. ${claim}`);
  });

  test('should leave what a screen reader heard as it was when the details are shown after the claim', async () => {
    open('?games-board=new&games-details=hidden');
    await chessGame.bringPositionUpThreeTimes();

    await movesCardFold.shows();

    expect(await chessGame.heard()).toBe(`Black knight, f6 to g8. White to move. ${claim}`);
  });

  test('should say how to reach the menu under the board once the details are hidden after the claim', async () => {
    open('?games-board=new');
    await chessGame.bringPositionUpThreeTimes();

    await movesCardFold.hides();

    expect(await chessGame.saidUnderBoard()).toEqual([`${claim} Show the details to reach it.`]);
  });

  test('should stop saying it under the board once the details are shown after the claim', async () => {
    open('?games-board=new&games-details=hidden');
    await chessGame.bringPositionUpThreeTimes();

    await movesCardFold.shows();

    expect(await chessGame.saidUnderBoard()).toEqual([claim]);
  });

  test('should leave out how to reach the menu while the details are shown', async () => {
    open('?games-board=new');

    await chessGame.bringPositionUpThreeTimes();

    expect(await chessGame.saidUnderBoard()).toEqual([claim]);
    expect(await chessGame.heard()).toBe(`Black knight, f6 to g8. White to move. ${claim}`);
  });

  test('should say under the board that the browser does not keep the game', async () => {
    openWithStorageBlocked(`${Paths.games}?games-board=new&games-details=hidden`);

    await chessGame.whitePlays();

    expect(await chessGame.saidUnderBoard()).toEqual([gone, '']);
  });

  test('should say both that the game is not kept and that a draw can be claimed', async () => {
    openWithStorageBlocked(`${Paths.games}?games-board=new&games-details=hidden`);

    await chessGame.bringPositionUpThreeTimes();

    expect(await chessGame.saidUnderBoard()).toEqual([gone, `${claim} Show the details to reach it.`]);
  });

  test('should leave the words about keeping to the card while the details are shown', async () => {
    openWithStorageBlocked();

    await chessGame.whitePlays();

    expect(await chessGame.saidUnderBoard()).toEqual(['']);
  });
});
