import {render, waitFor} from '@testing-library/react';
import {Paths} from '@navigation';
import {TestApp} from '@__test_support/TestApp';
import {appAddress} from '@__test_support/address';
import {Page, ThePage} from '@page';
import {GamesPage} from '../GamesPage';
import {chessBoard} from '../Chess/__test_support/chessBoard';
import {chessDashboard} from '../Chess/__test_support/chessDashboard';
import {chessDetails} from '../Chess/__test_support/chessDetails';
import {chessReplay} from '../Chess/__test_support/chessReplay';

const blockedPage: Page = {
  addEventListener: () => undefined,
  removeEventListener: () => undefined,
  origin: '',
  location: {search: ''},
  get localStorage(): Storage {
    throw new DOMException('The operation is insecure.', 'SecurityError');
  }
};

const open = (query: string): void => {
  render(<TestApp at={`${Paths.games}${query}`}/>);
};

const openWithStorageBlocked = (): void => {
  render(<TestApp at={Paths.games} cameFrom={Paths.home}>
    <ThePage.Provider value={blockedPage}><GamesPage/></ThePage.Provider>
  </TestApp>);
};

const whitePlays = async (): Promise<void> => {
  await chessBoard.press('e2');
  await chessBoard.press('e4');
};

describe('hiding the details of a chess game', () => {
  afterEach(() => window.localStorage.clear());

  test('should offer to hide the details, said as expanded, beside a game', async () => {
    open('?games-board=new');

    expect(await chessDetails.hideButton()).toBeVisible();
  });

  test('should say the button controls the Moves card', async () => {
    open('?games-board=new');

    expect(await chessDetails.panelControlled()).toBe(await chessBoard.movesCard());
  });

  test('should offer to show the details, with the focus still there, once they are hidden', async () => {
    open('?games-board=new');

    await chessDetails.hides();

    expect(await chessDetails.showButton()).toHaveFocus();
  });

  test('should offer to hide the details again once they are shown', async () => {
    open('?games-board=new&games-details=hidden');

    await chessDetails.shows();

    expect(await chessDetails.hideButton()).toHaveFocus();
  });

  test('should write the choice to the address', async () => {
    open('?games-board=new');

    await chessDetails.hides();

    expect(appAddress.shown()).toContain('games-details=hidden');
  });

  test('should open a game with its details hidden when the address says so', async () => {
    open('?games-board=new&games-details=hidden');

    expect(await chessDetails.showButton()).toBeVisible();
  });

  test('should still tell a screen reader each move while the details are hidden', async () => {
    open('?games-board=new&games-details=hidden');

    await whitePlays();

    expect(await chessBoard.heard()).toBe('White pawn, e2 to e4. Black to move');
  });

  test('should tell a screen reader of a move outside the card that hides', async () => {
    open('?games-board=new');

    expect(await chessDetails.panelControlled()).not.toContainElement(await chessBoard.heardFrom());
  });

  test('should keep a piece picked up when the details are hidden before the first move', async () => {
    open('?games-board=new');
    await chessBoard.press('e2');

    await chessDetails.hides();

    expect(await chessBoard.nameOf('e2')).toBe('e2, white pawn, picked up');
  });

  test('should play on in a game the browser does not keep when the details are hidden', async () => {
    openWithStorageBlocked();
    await chessDashboard.starts();
    await whitePlays();

    await chessDetails.hides();

    expect(await chessBoard.nameOf('e4')).toBe('e4, white pawn');
  });

  test('should leave a game the browser does not keep on the board when Back shows the details again', async () => {
    openWithStorageBlocked();
    await chessDashboard.starts();
    await whitePlays();
    await chessDetails.hides();

    await appAddress.back();

    expect(await chessDetails.hideButton()).toBeVisible();
    expect(await chessBoard.nameOf('e4')).toBe('e4, white pawn');
  });

  test('should keep the move the board went back to when the details are hidden at once', async () => {
    chessReplay.opensFinished();
    await chessReplay.presses('Back one move');

    await chessDetails.hides();

    expect(await chessReplay.title()).toBe('Moves 3 of 4');
    await waitFor(() => expect(chessReplay.address()).toContain('games-move=3'));
  });

  test('should not offer to hide anything on the dashboard', async () => {
    open('?games-details=hidden');

    await chessDashboard.says('Two players at this screen');

    expect(chessDetails.offered()).toEqual([]);
  });

  test('should open the next game the way the player left the last one', async () => {
    open('?games-details=hidden');

    await chessDashboard.starts();

    expect(await chessDetails.showButton()).toBeVisible();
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
    await whitePlays();
    await chessBoard.chooseFromTheMenu('Black resigns');

    await chessDetails.hides();

    expect(await chessBoard.sidesRead()).toEqual(['White wins', 'Black']);
  });

  test('should stand beside both sides after a draw the players agreed', async () => {
    open('?games-board=new');
    await chessBoard.chooseFromTheMenu('Agree a draw');

    await chessDetails.hides();

    expect(await chessBoard.sidesRead()).toEqual(['White draw', 'Black draw']);
  });

  test('should stand beside both sides after a draw a player claimed', async () => {
    open('?games-board=new');
    await chessBoard.bringThePositionUpThreeTimes();
    await chessBoard.chooseFromTheMenu('Claim a draw');

    await chessDetails.hides();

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

    await chessDetails.shows();

    expect(await chessBoard.sidesRead()).toEqual(['White', 'Black']);
  });

  test('should stand while the board shows an earlier move', async () => {
    chessReplay.opensFinished('&games-move=1&games-details=hidden');

    expect(await chessBoard.sidesRead()).toEqual(['White', 'Black wins']);
  });

  test('should not be there while the game goes on', async () => {
    open('?games-board=new&games-details=hidden');

    await whitePlays();

    expect(await chessBoard.sidesRead()).toEqual(['White', 'Black to move']);
  });

  test('should be told to a screen reader only once', async () => {
    open('?games-board=new&games-details=hidden');

    await chessBoard.givesMateAsBlack();

    expect(await chessBoard.heard()).toBe('Black queen, d8 to h4. Checkmate. Black wins.');
  });
});
