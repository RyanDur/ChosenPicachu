import {placement} from '../../rules';
import {placementOf} from '../__test_support/placementOf';
import {pressedIn} from '../__test_support/pressedIn';
import {game} from '../game';
import {gameChange} from '../gameChange';
import {gameReading} from '../gameReading';

describe('what is heard', () => {
  test('should be whose move it is before the first move', () => {
    expect(gameReading.of(game.start).heard()).toBe('White to move');
  });

  test('should be the piece the player picked up', () => {
    expect(gameReading.of(pressedIn(game.start, 'e2')).heard()).toBe('White pawn, e2, picked up');
  });

  test('should be white’s move and then black’s turn', () => {
    expect(gameReading.of(pressedIn(game.start, 'e2', 'e4')).heard()).toBe('White pawn, e2 to e4. Black to move');
  });

  test('should be black’s move and then white’s turn', () => {
    expect(gameReading.of(pressedIn(game.start, 'e2', 'e4', 'g8', 'f6')).heard())
      .toBe('Black knight, g8 to f6. White to move');
  });

  test('should be the next piece picked up, and no longer the last move', () => {
    expect(gameReading.of(pressedIn(game.start, 'e2', 'e4', 'e7')).heard()).toBe('Black pawn, e7, picked up');
  });
});

describe('what is heard of the piece in hand', () => {
  const holding = pressedIn(game.start, 'e2');

  test('should be the new piece alone when the player changes their mind', () => {
    expect(gameReading.of(pressedIn(holding, 'g1')).heard()).toBe('White knight, g1, picked up');
  });

  test('should be that it was let go with Escape', () => {
    expect(gameReading.of(gameChange.reduce(holding, gameChange.released())).heard()).toBe('White pawn, e2, let go');
  });

  test('should be that it was let go when its own square is pressed again', () => {
    expect(gameReading.of(pressedIn(holding, 'e2')).heard()).toBe('White pawn, e2, let go');
  });

  test('should be that it was let go after a move was turned away', () => {
    expect(gameReading.of(gameChange.reduce(pressedIn(game.start, 'a1', 'a3'), gameChange.released())).heard())
      .toBe('White rook, a1, let go');
  });

  test('should not change when Escape is pressed with nothing held', () => {
    const moved = pressedIn(holding, 'e4');

    expect(gameReading.of(gameChange.reduce(moved, gameChange.released())).heard()).toBe(gameReading.of(moved).heard());
  });
});

describe('a press that is turned away', () => {
  const reason = 'That piece is Black’s, and it is White’s move.';
  const turnedAway = pressedIn(game.start, 'e7');

  test('should give its reason', () => {
    expect(gameReading.of(turnedAway).refusalSaid()).toBe(reason);
  });

  test('should be heard as what was pressed and then its reason', () => {
    expect(gameReading.of(turnedAway).heard()).toBe('Black pawn, e7. That piece is Black’s, and it is White’s move.');
  });

  test('should be heard again when another piece is turned away for the same reason', () => {
    expect(gameReading.of(pressedIn(turnedAway, 'd7')).heard())
      .toBe('Black pawn, d7. That piece is Black’s, and it is White’s move.');
  });

  test('should leave the turn said as it was', () => {
    expect(gameReading.of(turnedAway).said()).toBe('White to move');
  });

  test('should put the reader’s place on the pressed square', () => {
    expect(turnedAway.place).toBe('e7');
  });

  test('should leave the board as it was', () => {
    expect(placementOf(turnedAway)).toEqual(placement.starting);
  });

  test('should keep its reason while the reader moves about', () => {
    expect(gameReading.of(gameChange.reduce(turnedAway, gameChange.placeMoved({to: 'e6'}))).refusalSaid()).toBe(reason);
  });

  test('should keep its reason when an empty square is pressed with nothing picked', () => {
    expect(gameReading.of(pressedIn(turnedAway, 'e4')).refusalSaid()).toBe(reason);
  });

  test('should have no reason left once a piece is picked up', () => {
    expect(gameReading.of(pressedIn(turnedAway, 'e2')).refusalSaid()).toBe('');
  });

  test('should give way to the piece picked up next', () => {
    expect(gameReading.of(pressedIn(turnedAway, 'e2')).heard()).toBe('White pawn, e2, picked up');
  });

  test('should give way to a pick without bringing the last move back', () => {
    expect(gameReading.of(pressedIn(game.start, 'e2', 'e4', 'd2', 'd7')).heard()).toBe('Black pawn, d7, picked up');
  });

  test('should have no reason left once the player lets go', () => {
    expect(gameReading.of(gameChange.reduce(turnedAway, gameChange.released())).refusalSaid()).toBe('');
  });

  test('should have no reason left once the game ends', () => {
    expect(gameReading.of(gameChange.reduce(turnedAway, gameChange.drawAgreed())).refusalSaid()).toBe('');
  });

  test('should give way to the next move', () => {
    expect(gameReading.of(pressedIn(turnedAway, 'e2', 'e4')).heard()).toBe('White pawn, e2 to e4. Black to move');
  });
});
