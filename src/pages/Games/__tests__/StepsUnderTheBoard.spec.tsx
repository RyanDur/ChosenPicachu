import {heldClock} from '@__test_support/heldClock';
import {chessBoard} from '../Chess/__test_support/chessBoard';
import {chessReplay} from '../Chess/__test_support/chessReplay';
import {stepsUnderTheBoard} from '../Chess/__test_support/stepsUnderTheBoard';

const untilTheFirstMove = 500;

const untilTheNextMove = 700;

describe('the steps under the board', () => {
  afterEach(() => vi.useRealTimers());

  test('should be the four arrows and then play', async () => {
    chessReplay.opensFinished('&games-move=2');

    expect(await stepsUnderTheBoard.buttonNames()).toEqual([
      'To the start of the game', 'Back one move', 'Forward one move', 'To the end of the game', 'Play it through from here'
    ]);
  });

  test('should lead on by Tab from the last arrow to play', async () => {
    chessReplay.opensFinished('&games-move=2');

    await stepsUnderTheBoard.tabsOnFrom('To the end of the game');

    expect(await stepsUnderTheBoard.button('Play it through from here')).toHaveFocus();
  });

  test('should keep the focus on the play button once the moves are over', async () => {
    heldClock.hold();
    chessReplay.opensFinished('&games-move=2');
    await stepsUnderTheBoard.presses('Play it through from here');
    await heldClock.moves(untilTheFirstMove);

    await heldClock.moves(untilTheNextMove);

    expect(await stepsUnderTheBoard.button('Play it through from the start')).toHaveFocus();
  });

  test('should be the four arrows alone for a game that ended before any move', async () => {
    chessReplay.opensEndedBeforeAnyMove();

    expect(await stepsUnderTheBoard.buttonNames()).toEqual([
      'To the start of the game', 'Back one move', 'Forward one move', 'To the end of the game'
    ]);
  });

  test('should wait until the game is over', async () => {
    chessReplay.opensUnfinished();

    await chessBoard.found();

    expect(stepsUnderTheBoard.ifAny()).toBeNull();
  });

  test('should step the same game as the Moves card', async () => {
    chessReplay.opensFinished();

    await stepsUnderTheBoard.presses('Back one move');

    expect(await chessReplay.heading()).toBe('Moves 3 of 4');
  });

  test('should keep the focus on the play button when it offers to stop', async () => {
    chessReplay.opensFinished('&games-move=2');

    await stepsUnderTheBoard.presses('Play it through from here');

    expect(await stepsUnderTheBoard.button('Stop')).toHaveFocus();
  });

  test('should keep the focus on the play button when a player stops the moves', async () => {
    chessReplay.opensFinished('&games-move=2');
    await stepsUnderTheBoard.presses('Play it through from here');

    await stepsUnderTheBoard.presses('Stop');

    expect(await stepsUnderTheBoard.button('Play it through from here')).toHaveFocus();
  });
});
