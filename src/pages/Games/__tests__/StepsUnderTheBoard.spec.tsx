import {chessBoard} from '../Chess/__test_support/chessBoard';
import {chessReplay} from '../Chess/ChessGame/MovesCard/__test_support/chessReplay';
import {gameStepper} from '../Chess/ChessGame/GameStepper/__test_support/gameStepper';

describe('the steps under the board', () => {
  test('should be the four arrows and then play', async () => {
    chessReplay.opensFinished('&games-move=2');

    expect(await gameStepper.buttonNames()).toEqual([
      'To the start of the game', 'Back one move', 'Forward one move', 'To the end of the game', 'Play it through from here'
    ]);
  });

  test('should lead on by Tab from the last arrow to play', async () => {
    chessReplay.opensFinished('&games-move=2');

    await gameStepper.tabsOnFrom('To the end of the game');

    expect(await gameStepper.button('Play it through from here')).toHaveFocus();
  });

  test('should be the four arrows alone for a game that ended before any move', async () => {
    chessReplay.opensEndedBeforeAnyMove();

    expect(await gameStepper.buttonNames()).toEqual([
      'To the start of the game', 'Back one move', 'Forward one move', 'To the end of the game'
    ]);
  });

  test('should wait until the game is over', async () => {
    chessReplay.opensUnfinished();

    await chessBoard.found();

    expect(gameStepper.ifAny()).toBeNull();
  });

  test('should step the same game as the Moves card', async () => {
    chessReplay.opensFinished();

    await gameStepper.presses('Back one move');

    expect(await chessReplay.heading()).toBe('Moves 3 of 4');
  });

  test('should keep the focus on the play button when it offers to stop', async () => {
    chessReplay.opensFinished('&games-move=2');

    await gameStepper.presses('Play it through from here');

    expect(await gameStepper.button('Stop')).toHaveFocus();
  });

  test('should keep the focus on the play button when a player stops the moves', async () => {
    chessReplay.opensFinished('&games-move=2');
    await gameStepper.presses('Play it through from here');

    await gameStepper.presses('Stop');

    expect(await gameStepper.button('Play it through from here')).toHaveFocus();
  });
});
