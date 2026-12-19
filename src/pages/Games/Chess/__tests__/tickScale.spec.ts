import {tickScale} from '../tickScale';

describe('how many moves a tick stands for', () => {
  test('should be one while 40 ticks are enough for every move', () => {
    expect([0, 1, 40].map(tickScale.movesPerTick)).toEqual([1, 1, 1]);
  });

  test('should be two once a tick for each move would be more than 40', () => {
    expect([41, 80, 81].map(tickScale.movesPerTick)).toEqual([2, 2, 2]);
  });

  test('should be ten once a tick for every second move would be more than 40', () => {
    expect([82, 200, 400, 401, 409].map(tickScale.movesPerTick)).toEqual([10, 10, 10, 10, 10]);
  });

  test('should go on growing with the game', () => {
    expect([410, 820, 2050].map(tickScale.movesPerTick)).toEqual([20, 50, 100]);
  });
});
