import {placement} from '../../rules';
import {boardOf} from '../__test_support/boardOf';
import {pressedIn} from '../__test_support/pressedIn';
import {standingOn} from '../__test_support/standingOn';
import {game} from '../game';
import {gameChange} from '../gameChange';
import {gameReading} from '../gameReading';

describe('a press on the board', () => {
  test('should pick up the piece on the pressed square when nothing is picked', () => {
    expect(pressedIn(game.start, 'e2').picked).toBe('e2');
  });

  test('should move the place to the pressed square', () => {
    expect(pressedIn(game.start, 'g1').place).toBe('g1');
  });

  test('should pick up nothing on an empty square', () => {
    expect(pressedIn(game.start, 'e4').picked).toBeUndefined();
  });

  test('should let go when the picked square is pressed again', () => {
    expect(pressedIn(game.start, 'e2', 'e2').picked).toBeUndefined();
  });

  test('should pick up a piece of the same side in place of the one picked', () => {
    expect(pressedIn(game.start, 'e2', 'g1').picked).toBe('g1');
  });

  test('should put the picked piece on a pressed empty square', () => {
    const played = pressedIn(game.start, 'e2', 'e4');

    expect([standingOn(played, 'e4'), standingOn(played, 'e2')]).toEqual(['e4, white pawn', 'e2, empty']);
  });

  test('should let go once the piece is put down', () => {
    expect(pressedIn(game.start, 'e2', 'e4').picked).toBeUndefined();
  });

  test('should move each piece in turn as the moves were made', () => {
    const played = pressedIn(game.start, 'e2', 'e3', 'e7', 'e5', 'e3', 'e4');

    expect([standingOn(played, 'e4'), standingOn(played, 'e5'), standingOn(played, 'e3')])
      .toEqual(['e4, white pawn', 'e5, black pawn', 'e3, empty']);
  });
});

describe('the turn', () => {
  test('should be white’s at the start', () => {
    expect(game.turn(game.start)).toBe('white');
  });

  test('should pass to black once white has moved', () => {
    expect(game.turn(pressedIn(game.start, 'e2', 'e4'))).toBe('black');
  });

  test('should come back to white once black has moved', () => {
    expect(game.turn(pressedIn(game.start, 'e2', 'e4', 'e7', 'e5'))).toBe('white');
  });

  test('should keep the other side’s piece from being picked', () => {
    expect(pressedIn(game.start, 'e7').picked).toBeUndefined();
  });

  test('should still move the place to the other side’s piece when it is pressed', () => {
    expect(pressedIn(game.start, 'e7').place).toBe('e7');
  });

  test('should be said as the side to move', () => {
    expect(gameReading.of(pressedIn(game.start, 'e2', 'e4')).said()).toBe('Black to move');
  });
});

describe('a press once the game has ended', () => {
  const drawn = gameChange.reduce(game.start, gameChange.drawAgreed());

  test('should be turned away on a piece because the game is over', () => {
    expect(gameReading.of(pressedIn(drawn, 'e2')).refusalSaid()).toBe('The game is over, so no piece can move.');
  });

  test('should be turned away on an empty square too', () => {
    expect(gameReading.of(pressedIn(drawn, 'e4')).refusalSaid()).toBe('The game is over, so no piece can move.');
  });

  test('should say that the game is over before it says whose piece it is', () => {
    expect(gameReading.of(pressedIn(drawn, 'e7')).refusalSaid()).toBe('The game is over, so no piece can move.');
  });

  test('should pick nothing up and move nothing, however many squares are pressed', () => {
    const pressed = pressedIn(drawn, 'e2', 'e4');

    expect([pressed.picked, boardOf(pressed)]).toEqual([undefined, placement.starting]);
  });

  test('should be heard as the square alone and then the reason when the square is empty', () => {
    expect(gameReading.of(pressedIn(drawn, 'e4')).heard()).toBe('e4. The game is over, so no piece can move.');
  });

  test('should leave the result said', () => {
    expect(gameReading.of(pressedIn(drawn, 'e2')).said()).toBe('The players agreed a draw.');
  });
});

describe('a move that is turned away', () => {
  const turnedAway = pressedIn(game.start, 'a1', 'a3');

  test('should leave the board as it was', () => {
    expect(boardOf(turnedAway)).toEqual(placement.starting);
  });

  test('should keep the piece picked', () => {
    expect(turnedAway.picked).toBe('a1');
  });

  test('should give how the piece moves as its reason', () => {
    expect(gameReading.of(turnedAway).refusalSaid()).toBe(
      'That move was turned away. A rook moves along its row or its column, and stops at the first piece in its way.'
    );
  });

  test('should leave the turn where it was', () => {
    expect(game.turn(turnedAway)).toBe('white');
  });
});
