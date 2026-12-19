import {render} from '@testing-library/react';
import {Paths} from '@navigation';
import {Page, ThePage} from '@page';
import {refusingStorage} from '@__test_support/refusingStorage';
import {TestApp} from '@__test_support/TestApp';
import {GamesPage} from '../GamesPage';
import {chessDashboard} from '../Chess/__test_support/chessDashboard';
import {chessReplay} from '../Chess/__test_support/chessReplay';
import {removalQuestion} from '../Chess/__test_support/removalQuestion';
import {KeptGame, keptGames} from '../Chess/kept';

const afterOneMove: KeptGame = {id: 'one', lastPlayed: 1, moves: [{from: 'e2', to: 'e4'}]};

const afterTwoMoves: KeptGame = {
  id: 'two', lastPlayed: 2, moves: [{from: 'd2', to: 'd4'}, {from: 'd7', to: 'd5'}]
};

const refusingPage: Page = {
  addEventListener: () => undefined,
  removeEventListener: () => undefined,
  dispatchEvent: () => true,
  origin: '',
  document: window.document,
  location: {search: '', assign: () => undefined},
  crypto: window.crypto,
  sessionStorage: window.sessionStorage,
  localStorage: {
    get length(): number {
      return window.localStorage.length;
    },
    key: at => window.localStorage.key(at),
    getItem: key => window.localStorage.getItem(key),
    setItem: () => undefined,
    removeItem: refusingStorage.refuse
  }
};

const openWithTwoGames = (): void => {
  keptGames.writeTo(window, afterOneMove);
  keptGames.writeTo(window, afterTwoMoves);
  render(<TestApp at={Paths.games}/>);
};

const openWhereNothingCanBeRemoved = (): void => {
  keptGames.writeTo(window, afterOneMove);
  render(<TestApp at={Paths.games}><ThePage.Provider value={refusingPage}><GamesPage/></ThePage.Provider></TestApp>);
};

describe('removing a kept game', () => {
  afterEach(() => window.localStorage.clear());

  test('should ask before it removes a game', async () => {
    openWithTwoGames();

    await removalQuestion.asksAbout(0);

    expect(await removalQuestion.askedOn()).toEqual([true, false]);
    expect(await chessDashboard.diagrams()).toEqual(['The board after 2 moves', 'The board after 1 move']);
  });

  test('should describe the button that asks by the game it is about', async () => {
    openWithTwoGames();

    expect(await removalQuestion.asker(0)).toHaveAccessibleDescription('White to move 2 moves played.');
    expect(await removalQuestion.asker(1)).toHaveAccessibleDescription('Black to move 1 move played.');
  });

  test('should say a removed game cannot be brought back', async () => {
    openWithTwoGames();

    await removalQuestion.asksAbout(0);

    expect(await removalQuestion.shown()).toHaveAccessibleName('Remove this game? It cannot be brought back.');
  });

  test('should put the question in place of the way into the game', async () => {
    openWithTwoGames();

    await removalQuestion.asksAbout(0);

    expect(await removalQuestion.leavesAWayInto(0)).toBe(false);
    expect(await removalQuestion.leavesAWayInto(1)).toBe(true);
  });

  test('should ask about one game at a time', async () => {
    openWithTwoGames();
    await removalQuestion.asksAbout(0);

    await removalQuestion.asksAbout(1);

    expect(await removalQuestion.askedOn()).toEqual([false, true]);
  });

  test('should put the focus on keeping the game when it asks', async () => {
    openWithTwoGames();

    await removalQuestion.asksAbout(0);

    expect(await removalQuestion.keepButton()).toHaveFocus();
  });

  test('should keep every game when the player keeps it', async () => {
    openWithTwoGames();
    await removalQuestion.asksAbout(0);

    await removalQuestion.keepsIt();

    expect(await removalQuestion.askedOn()).toEqual([false, false]);
  });

  test('should give the focus back to the button that asked when the player keeps the game', async () => {
    openWithTwoGames();
    await removalQuestion.asksAbout(1);

    await removalQuestion.keepsIt();

    expect(await removalQuestion.asker(1)).toHaveFocus();
  });

  test('should remove only the game it asked about', async () => {
    openWithTwoGames();

    await removalQuestion.removesTheFirst();

    expect(await chessDashboard.diagrams()).toEqual(['The board after 1 move']);
    expect(keptGames.readFrom(window).map(({games}) => games).orElse([])).toEqual([afterOneMove]);
  });

  test('should put the focus on the Boards heading once a game is removed', async () => {
    openWithTwoGames();

    await removalQuestion.removesTheFirst();

    expect(await chessDashboard.boardsHeading()).toHaveFocus();
  });

  test('should put the focus on the Boards heading once the last game is removed', async () => {
    openWithTwoGames();
    await removalQuestion.removesTheFirst();

    await removalQuestion.removesTheFirst();

    expect(chessDashboard.hasNoBoards()).toBe(true);
    expect(await chessDashboard.boardsHeading()).toHaveFocus();
  });

  test('should tell a screen reader the game is removed', async () => {
    openWithTwoGames();

    await removalQuestion.removesTheFirst();

    expect(chessDashboard.heard()).toEqual(['Game removed.']);
  });

  test('should have nothing to tell while it asks about the next game', async () => {
    openWithTwoGames();
    await removalQuestion.removesTheFirst();

    await removalQuestion.asksAbout(0);

    expect(chessDashboard.heard()).toEqual([]);
  });

  test('should open the next game at its last move when the removed one was open at an earlier move', async () => {
    keptGames.writeTo(window, {...afterTwoMoves, ending: {type: 'resigned', side: 'white'}});
    render(<TestApp at={`${Paths.games}?games-board=removed&games-move=1`}/>);
    expect(await chessDashboard.says('That game is not kept in this browser.')).toBeVisible();

    await chessDashboard.replaysTheFirst();

    expect(await chessReplay.heading()).toBe('Moves 2 of 2');
  });

  test('should say so when the browser does not let the game be removed', async () => {
    openWhereNothingCanBeRemoved();

    await removalQuestion.removesTheFirst();

    expect(chessDashboard.heard()).toEqual([removalQuestion.refusal]);
    expect(await removalQuestion.askedOn()).toEqual([true]);
  });

  test('should leave the focus where it is when the browser does not let the game be removed', async () => {
    openWhereNothingCanBeRemoved();

    await removalQuestion.removesTheFirst();

    expect(await removalQuestion.removeButton()).toHaveFocus();
  });

  test('should say it again when the browser refuses a second time', async () => {
    openWhereNothingCanBeRemoved();
    await removalQuestion.removesTheFirst();
    const first = removalQuestion.refusalSaid();

    await removalQuestion.removesIt();

    expect(first).not.toBeInTheDocument();
    expect(removalQuestion.refusalSaid()).toBeVisible();
  });
});
