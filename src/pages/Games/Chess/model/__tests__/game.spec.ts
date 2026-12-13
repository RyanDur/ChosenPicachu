import {game} from '../game';

describe('a game of chess', () => {
  test('should start with the reader’s place on e2', () => {
    expect(game.start.cursor).toBe('e2');
  });

  test('should move the reader’s place to the square it is moved to', () => {
    expect(game.reduce(game.start, game.cursorMoved('f2')).cursor).toBe('f2');
  });
});
