import {render, waitFor} from '@testing-library/react';
import {Paths} from '@navigation';
import {TestApp} from '@__test_support/TestApp';
import {appAddress} from '@__test_support/address';
import {chessBoard} from '../Chess/__test_support/chessBoard';
import {chessDashboard} from '../Chess/__test_support/chessDashboard';
import {movesCardFold} from '../Chess/__test_support/movesCardFold';
import {chessReplay} from '../Chess/__test_support/chessReplay';
import {fillTheRoomLeft} from '../Chess/__test_support/fillTheRoomLeft';
import {openWithStorageBlocked} from '../Chess/__test_support/openWithStorageBlocked';

const open = (query: string): void => {
  render(<TestApp at={`${Paths.games}${query}`}/>);
};

describe('hiding the details of a chess game', () => {
  afterEach(() => window.localStorage.clear());

  test('should offer to hide the details, said as expanded, beside a game', async () => {
    open('?games-board=new');

    expect(await movesCardFold.hideButton()).toBeVisible();
  });

  test('should say the button controls the Moves card', async () => {
    open('?games-board=new');

    expect(await movesCardFold.panelControlled()).toBe(await chessBoard.movesCard());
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
    await chessBoard.whitePlays();

    await movesCardFold.hides();

    expect(await chessBoard.nameOf('e4')).toBe('e4, white pawn');
  });

  test('should leave a game the browser does not keep on the board when Back shows the details again', async () => {
    openWithStorageBlocked(Paths.games);
    await chessDashboard.starts();
    await chessBoard.whitePlays();
    await movesCardFold.hides();

    await appAddress.back();

    expect(await movesCardFold.hideButton()).toBeVisible();
    expect(await chessBoard.nameOf('e4')).toBe('e4, white pawn');
  });

  test('should keep the move the board went back to when the details are hidden at once', async () => {
    chessReplay.opensFinished();
    await chessReplay.presses('Back one move');

    await movesCardFold.hides();

    expect(await chessReplay.title()).toBe('Moves 3 of 4');
    await waitFor(() => expect(chessReplay.address()).toContain('games-move=3'));
  });

  test('should not offer to hide anything on the dashboard', async () => {
    open('?games-details=hidden');

    await chessDashboard.says('Two players at this screen');

    expect(movesCardFold.offered()).toEqual([]);
  });

  test('should open the next game the way the player left the last one', async () => {
    open('?games-details=hidden');

    await chessDashboard.starts();

    expect(await movesCardFold.showButton()).toBeVisible();
  });
});

describe('the result of a game whose details are hidden', () => {
  afterEach(() => window.localStorage.clear());

  test('should stand beside the side that gave checkmate', async () => {
    open('?games-board=new&games-details=hidden');

    await chessBoard.givesMateAsBlack();

    expect(await chessBoard.sidesRead()).toEqual(['White', 'Black wins']);
  });

  test('should stand beside the side that did not resign', async () => {
    open('?games-board=new');
    await chessBoard.whitePlays();
    await chessBoard.chooseFromTheMenu('Black resigns');

    await movesCardFold.hides();

    expect(await chessBoard.sidesRead()).toEqual(['White wins', 'Black']);
  });

  test('should stand beside both sides after a draw the players agreed', async () => {
    open('?games-board=new');
    await chessBoard.chooseFromTheMenu('Agree a draw');

    await movesCardFold.hides();

    expect(await chessBoard.sidesRead()).toEqual(['White draw', 'Black draw']);
  });

  test('should stand beside both sides after a draw a player claimed', async () => {
    open('?games-board=new');
    await chessBoard.bringThePositionUpThreeTimes();
    await chessBoard.chooseFromTheMenu('Claim a draw');

    await movesCardFold.hides();

    expect(await chessBoard.sidesRead()).toEqual(['White draw', 'Black draw']);
  });

  test('should stand beside both sides after a draw the board brought', async () => {
    open('?games-board=new&games-details=hidden');

    await chessBoard.bringThePositionUpThreeTimes();
    await chessBoard.bringThePositionUpThreeTimes();

    expect(await chessBoard.sidesRead()).toEqual(['White draw', 'Black draw']);
  });

  test('should leave the names alone while the card says it', async () => {
    open('?games-board=new');

    await chessBoard.chooseFromTheMenu('Agree a draw');

    expect(await chessBoard.sidesRead()).toEqual(['White', 'Black']);
  });

  test('should leave the names once the details are shown again', async () => {
    open('?games-board=new&games-details=hidden');
    await chessBoard.givesMateAsBlack();

    await movesCardFold.shows();

    expect(await chessBoard.sidesRead()).toEqual(['White', 'Black']);
  });

  test('should stand while the board shows an earlier move', async () => {
    chessReplay.opensFinished('&games-move=1&games-details=hidden');

    expect(await chessBoard.sidesRead()).toEqual(['White', 'Black wins']);
  });

  test('should not be there while the game goes on', async () => {
    open('?games-board=new&games-details=hidden');

    await chessBoard.whitePlays();

    expect(await chessBoard.sidesRead()).toEqual(['White', 'Black to move']);
  });

  test('should be told to a screen reader with the move that ended the game', async () => {
    open('?games-board=new&games-details=hidden');

    await chessBoard.givesMateAsBlack();

    expect(await chessBoard.heard()).toBe('Black queen, d8 to h4. Checkmate. Black wins.');
  });
});

describe('what the Moves card says, while the details are hidden', () => {
  const claim = 'This position has come up three times. Either player can claim a draw from the Game menu.';
  const gone = 'This browser does not let this site keep games, so this one is gone when you leave it.';

  afterEach(() => window.localStorage.clear());

  test('should say how to reach the menu a draw is claimed from', async () => {
    open('?games-board=new&games-details=hidden');

    await chessBoard.bringThePositionUpThreeTimes();

    expect(await chessBoard.saidUnderTheBoard()).toEqual([`${claim} Show the details to reach it.`]);
  });

  test('should tell a screen reader how to reach the menu a draw is claimed from', async () => {
    open('?games-board=new&games-details=hidden');

    await chessBoard.bringThePositionUpThreeTimes();

    expect(await chessBoard.heard())
      .toBe(`Black knight, f6 to g8. White to move. ${claim} Show the details to reach it.`);
  });

  test('should say how to reach the menu before the words about keeping, when one move brings both', async () => {
    open('?games-board=new&games-details=hidden');
    await chessBoard.pressInTurn('g1', 'f3', 'g8', 'f6', 'f3', 'g1', 'f6', 'g8', 'g1', 'f3', 'g8', 'f6', 'f3', 'g1');
    fillTheRoomLeft();

    await chessBoard.pressInTurn('f6', 'g8');

    expect(await chessBoard.heard()).toBe(
      `Black knight, f6 to g8. White to move. ${claim} Show the details to reach it. ` +
      'This browser has no more room, so moves from here on are not kept. You can play on.'
    );
  });

  test('should not tell a screen reader about the menu again when a piece is picked up', async () => {
    open('?games-board=new&games-details=hidden');
    await chessBoard.bringThePositionUpThreeTimes();

    await chessBoard.press('e2');

    expect(await chessBoard.heard()).toBe('White pawn, e2, picked up');
  });

  test('should leave what a screen reader heard as it was when the details are hidden after the claim', async () => {
    open('?games-board=new');
    await chessBoard.bringThePositionUpThreeTimes();

    await movesCardFold.hides();

    expect(await chessBoard.heard()).toBe(`Black knight, f6 to g8. White to move. ${claim}`);
  });

  test('should leave what a screen reader heard as it was when the details are shown after the claim', async () => {
    open('?games-board=new&games-details=hidden');
    await chessBoard.bringThePositionUpThreeTimes();

    await movesCardFold.shows();

    expect(await chessBoard.heard())
      .toBe(`Black knight, f6 to g8. White to move. ${claim} Show the details to reach it.`);
  });

  test('should say how to reach the menu under the board once the details are hidden after the claim', async () => {
    open('?games-board=new');
    await chessBoard.bringThePositionUpThreeTimes();

    await movesCardFold.hides();

    expect(await chessBoard.saidUnderTheBoard()).toEqual([`${claim} Show the details to reach it.`]);
  });

  test('should stop saying it under the board once the details are shown after the claim', async () => {
    open('?games-board=new&games-details=hidden');
    await chessBoard.bringThePositionUpThreeTimes();

    await movesCardFold.shows();

    expect(await chessBoard.saidUnderTheBoard()).toEqual([claim]);
  });

  test('should leave out how to reach the menu while the details are shown', async () => {
    open('?games-board=new');

    await chessBoard.bringThePositionUpThreeTimes();

    expect(await chessBoard.saidUnderTheBoard()).toEqual([claim]);
    expect(await chessBoard.heard()).toBe(`Black knight, f6 to g8. White to move. ${claim}`);
  });

  test('should say under the board that the browser does not keep the game', async () => {
    openWithStorageBlocked(`${Paths.games}?games-board=new&games-details=hidden`);

    await chessBoard.whitePlays();

    expect(await chessBoard.saidUnderTheBoard()).toEqual([gone, '']);
  });

  test('should say both that the game is not kept and that a draw can be claimed', async () => {
    openWithStorageBlocked(`${Paths.games}?games-board=new&games-details=hidden`);

    await chessBoard.bringThePositionUpThreeTimes();

    expect(await chessBoard.saidUnderTheBoard()).toEqual([gone, `${claim} Show the details to reach it.`]);
  });

  test('should leave the words about keeping to the card while the details are shown', async () => {
    openWithStorageBlocked();

    await chessBoard.whitePlays();

    expect(await chessBoard.saidUnderTheBoard()).toEqual(['']);
  });
});
