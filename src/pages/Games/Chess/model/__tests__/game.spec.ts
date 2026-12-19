import {game} from '../game';
import {position} from '../position';

describe('a game of chess', () => {
  test('should start with the reader’s place on e2', () => {
    expect(game.start.place).toBe('e2');
  });

  test('should move the reader’s place to the square it is moved to', () => {
    expect(game.reduce(game.start, game.placeMoved('f2')).place).toBe('f2');
  });

  test('should stand the pieces in their starting places before any move', () => {
    expect(game.position(game.start)).toEqual(position.starting);
  });
});
