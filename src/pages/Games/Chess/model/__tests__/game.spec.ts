import {game, Game} from '../game';
import {placement} from '../placement';
import {Square} from '../squares';

const pressedIn = (played: Game, ...pressed: readonly Square[]): Game =>
  pressed.reduce((now, square) => game.reduce(now, game.pressed(square)), played);

const standingOn = (played: Game, square: Square): string => placement.on(game.placement(played), square).named();

describe('a game of chess', () => {
  test('should start with the reader’s place on e2', () => {
    expect(game.start.place).toBe('e2');
  });

  test('should move the reader’s place to the square it is moved to', () => {
    expect(game.reduce(game.start, game.placeMoved('f2')).place).toBe('f2');
  });

  test('should stand the pieces in their starting places before any move', () => {
    expect(game.placement(game.start)).toEqual(placement.starting);
  });

  test('should start with nothing picked', () => {
    expect(game.start.picked).toBeUndefined();
  });
});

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
    const played = pressedIn(game.start, 'e2', 'e4', 'e7', 'e5', 'e4', 'e3');

    expect([standingOn(played, 'e3'), standingOn(played, 'e5'), standingOn(played, 'e4')])
      .toEqual(['e3, white pawn', 'e5, black pawn', 'e4, empty']);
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
    expect(game.toMove(pressedIn(game.start, 'e2', 'e4'))).toBe('Black to move');
  });
});

describe('what is heard', () => {
  test('should be whose move it is before the first move', () => {
    expect(game.heard(pressedIn(game.start, 'e2'))).toBe('White to move');
  });

  test('should be white’s move and then black’s turn', () => {
    expect(game.heard(pressedIn(game.start, 'e2', 'e4'))).toBe('White pawn, e2 to e4. Black to move');
  });

  test('should be black’s move and then white’s turn', () => {
    expect(game.heard(pressedIn(game.start, 'e2', 'e4', 'g8', 'f6'))).toBe('Black knight, g8 to f6. White to move');
  });

  test('should stay the last move while the next piece is picked', () => {
    expect(game.heard(pressedIn(game.start, 'e2', 'e4', 'e7'))).toBe('White pawn, e2 to e4. Black to move');
  });
});

describe('the last move', () => {
  test('should be none before any piece is put down', () => {
    expect(game.lastMove(pressedIn(game.start, 'e2')).orNull()).toBeNull();
  });

  test('should be the move the last piece put down made', () => {
    expect(game.lastMove(pressedIn(game.start, 'e2', 'e4', 'g8', 'f6')).orNull()).toEqual({from: 'g8', to: 'f6'});
  });
});

describe('taking a piece', () => {
  const taken = pressedIn(game.start, 'e2', 'e4', 'd7', 'd5', 'e4', 'd5');

  test('should stand the picked piece on the square of the piece it takes', () => {
    expect(standingOn(taken, 'd5')).toBe('d5, white pawn');
  });

  test('should leave one piece fewer on the board', () => {
    expect(game.placement(taken).size).toBe(placement.starting.size - 1);
  });

  test('should let go of the piece that took', () => {
    expect(taken.picked).toBeUndefined();
  });

  test('should pass the turn', () => {
    expect(game.turn(taken)).toBe('black');
  });

  test('should be heard with what was taken', () => {
    expect(game.heard(taken)).toBe('White pawn, e4 to d5, taking a pawn. Black to move');
  });

  test('should be heard with the kind of piece that stood there, not the kind that took it', () => {
    expect(game.heard(pressedIn(game.start, 'd1', 'b8'))).toBe('White queen, d1 to b8, taking a knight. Black to move');
  });
});

describe('starting again', () => {
  const startedAgain = game.reduce(
    pressedIn(game.start, 'e2', 'e4', 'd7', 'd5', 'e4', 'd5', 'd8'), game.startedAgain()
  );

  test('should put every piece back where it starts', () => {
    expect(game.placement(startedAgain)).toEqual(placement.starting);
  });

  test('should give White the move', () => {
    expect(game.turn(startedAgain)).toBe('white');
  });

  test('should let go of a picked piece', () => {
    expect(startedAgain.picked).toBeUndefined();
  });

  test('should put the reader’s place back on e2', () => {
    expect(startedAgain.place).toBe('e2');
  });
});

describe('a game under way', () => {
  test('should not be one with no moves played', () => {
    expect(game.underWay(pressedIn(game.start, 'e2'))).toBe(false);
  });

  test('should be one with a move played', () => {
    expect(game.underWay(pressedIn(game.start, 'e2', 'e4'))).toBe(true);
  });
});

describe('letting go', () => {
  test('should drop the pick', () => {
    expect(game.reduce(pressedIn(game.start, 'e2'), game.letGo()).picked).toBeUndefined();
  });

  test('should leave the board as it was', () => {
    expect(game.placement(game.reduce(pressedIn(game.start, 'e2'), game.letGo()))).toEqual(placement.starting);
  });

  test('should give back the very same game when nothing is held', () => {
    const moved = pressedIn(game.start, 'e2', 'e4');

    expect(game.reduce(moved, game.letGo())).toBe(moved);
  });
});
