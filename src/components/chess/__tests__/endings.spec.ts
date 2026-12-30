import {endings} from '../endings';

describe('who won', () => {
  test('should be the side that gave checkmate', () => {
    expect(endings.winner({type: 'checkmated', side: 'white'}).orNull()).toBe('black');
  });

  test('should be the side that did not resign', () => {
    expect(endings.winner({type: 'resigned', side: 'black'}).orNull()).toBe('white');
  });

  test('should be neither side after a draw the players agreed', () => {
    expect(endings.winner({type: 'drawn'}).orNull()).toBeNull();
  });

  test('should be neither side after a draw a player claimed', () => {
    expect(endings.winner({type: 'drawClaimed'}).orNull()).toBeNull();
  });

  test('should be neither side after a stalemate', () => {
    expect(endings.winner({type: 'stalemated'}).orNull()).toBeNull();
  });

  test('should be neither side with too few pieces left', () => {
    expect(endings.winner({type: 'tooFewPieces'}).orNull()).toBeNull();
  });

  test('should be neither side after fifty quiet moves', () => {
    expect(endings.winner({type: 'fiftyMoves'}).orNull()).toBeNull();
  });

  test('should be neither side after a position seen five times', () => {
    expect(endings.winner({type: 'seenFiveTimes'}).orNull()).toBeNull();
  });
});
