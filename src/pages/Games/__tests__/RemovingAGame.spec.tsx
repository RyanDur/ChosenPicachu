import {render, screen, within} from '@testing-library/react';
import {Paths} from '@navigation';
import {Page, ThePage} from '@page';
import {TestApp} from '@__test_support/TestApp';
import {GamesPage} from '../GamesPage';
import {chessDashboard} from '../Chess/__test_support/chessDashboard';
import {chessReplay} from '../Chess/__test_support/chessReplay';
import {KeptGame, keptGames} from '../Chess/kept';

const afterOneMove: KeptGame = {id: 'one', lastPlayed: 1, moves: [{from: 'e2', to: 'e4'}]};

const afterTwoMoves: KeptGame = {
  id: 'two', lastPlayed: 2, moves: [{from: 'd2', to: 'd4'}, {from: 'd7', to: 'd5'}]
};

const refusal = 'This browser did not let this site remove the game.';

const refusingPage: Page = {
  addEventListener: () => undefined,
  removeEventListener: () => undefined,
  origin: '',
  location: {search: ''},
  localStorage: {
    get length(): number {
      return window.localStorage.length;
    },
    key: at => window.localStorage.key(at),
    getItem: key => window.localStorage.getItem(key),
    setItem: () => undefined,
    removeItem: () => {
      throw new DOMException('The operation is insecure.', 'SecurityError');
    }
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

    await chessDashboard.asksToRemove(0);

    expect(await chessDashboard.asksOn()).toEqual([true, false]);
    expect(await chessDashboard.diagrams()).toEqual(['The board after 2 moves', 'The board after 1 move']);
  });

  test('should say a removed game cannot be brought back', async () => {
    openWithTwoGames();

    await chessDashboard.asksToRemove(0);

    expect(await screen.findByRole('group', {name: 'Remove this game?'}))
      .toHaveAccessibleDescription('It cannot be brought back.');
  });

  test('should put the question in place of the way into the game', async () => {
    openWithTwoGames();

    await chessDashboard.asksToRemove(0);

    const [asking] = await chessDashboard.cards();
    expect(within(asking).queryByRole('link', {name: 'Continue'})).not.toBeInTheDocument();
  });

  test('should ask about one game at a time', async () => {
    openWithTwoGames();
    await chessDashboard.asksToRemove(0);

    await chessDashboard.asksToRemove(1);

    expect(await chessDashboard.asksOn()).toEqual([false, true]);
  });

  test('should put the focus on keeping the game when it asks', async () => {
    openWithTwoGames();

    await chessDashboard.asksToRemove(0);

    expect(await screen.findByRole('button', {name: 'Keep it'})).toHaveFocus();
  });

  test('should keep every game when the player keeps it', async () => {
    openWithTwoGames();
    await chessDashboard.asksToRemove(0);

    await chessDashboard.keepsIt();

    expect(await chessDashboard.asksOn()).toEqual([false, false]);
  });

  test('should give the focus back to the button that asked when the player keeps the game', async () => {
    openWithTwoGames();
    await chessDashboard.asksToRemove(1);

    await chessDashboard.keepsIt();

    const [, kept] = await chessDashboard.cards();
    expect(within(kept).getByRole('button', {name: 'Remove'})).toHaveFocus();
  });

  test('should remove only the game it asked about', async () => {
    openWithTwoGames();

    await chessDashboard.removesTheFirst();

    expect(await chessDashboard.diagrams()).toEqual(['The board after 1 move']);
    expect(keptGames.readFrom(window).map(({games}) => games).orElse([])).toEqual([afterOneMove]);
  });

  test('should put the focus on the Boards heading once a game is removed', async () => {
    openWithTwoGames();

    await chessDashboard.removesTheFirst();

    expect(await chessDashboard.boardsHeading()).toHaveFocus();
  });

  test('should put the focus on the Boards heading once the last game is removed', async () => {
    openWithTwoGames();
    await chessDashboard.removesTheFirst();

    await chessDashboard.removesTheFirst();

    expect(chessDashboard.hasNoBoards()).toBe(true);
    expect(await chessDashboard.boardsHeading()).toHaveFocus();
  });

  test('should tell a screen reader the game is removed', async () => {
    openWithTwoGames();

    await chessDashboard.removesTheFirst();

    expect(chessDashboard.heard()).toEqual(['Game removed.']);
  });

  test('should have nothing to tell while it asks about the next game', async () => {
    openWithTwoGames();
    await chessDashboard.removesTheFirst();

    await chessDashboard.asksToRemove(0);

    expect(chessDashboard.heard()).toEqual([]);
  });

  test('should open the next game at its last move when the removed one was open at an earlier move', async () => {
    keptGames.writeTo(window, {...afterTwoMoves, ending: {type: 'resigned', side: 'white'}});
    render(<TestApp at={`${Paths.games}?games-board=removed&games-move=1`}/>);
    expect(await chessDashboard.says('That game is not kept in this browser.')).toBeVisible();

    await chessDashboard.replaysTheFirst();

    expect(await chessReplay.title()).toBe('Moves 2 of 2');
  });

  test('should say so when the browser does not let the game be removed', async () => {
    openWhereNothingCanBeRemoved();

    await chessDashboard.removesTheFirst();

    expect(chessDashboard.heard()).toEqual([refusal]);
    expect(await chessDashboard.asksOn()).toEqual([true]);
  });

  test('should leave the focus where it is when the browser does not let the game be removed', async () => {
    openWhereNothingCanBeRemoved();

    await chessDashboard.removesTheFirst();

    const question = await screen.findByRole('group', {name: 'Remove this game?'});
    expect(within(question).getByRole('button', {name: 'Remove'})).toHaveFocus();
  });

  test('should say it again when the browser refuses a second time', async () => {
    openWhereNothingCanBeRemoved();
    await chessDashboard.removesTheFirst();
    const first = screen.getByText(refusal);

    await chessDashboard.removesIt();

    expect(first).not.toBeInTheDocument();
    expect(screen.getByText(refusal)).toBeVisible();
  });
});
