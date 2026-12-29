import {tickScale} from '../tickScale';

describe('how many moves a tick stands for', () => {
  test('should be one before any move', () => {
    expect(tickScale.movesApart(0)).toBe(1);
  });

  test('should be one at 40 moves', () => {
    expect(tickScale.movesApart(40)).toBe(1);
  });

  test('should be two at 41 moves', () => {
    expect(tickScale.movesApart(41)).toBe(2);
  });

  test('should be two at 81 moves', () => {
    expect(tickScale.movesApart(81)).toBe(2);
  });

  test('should be ten at 82 moves', () => {
    expect(tickScale.movesApart(82)).toBe(10);
  });

  test('should be ten at 409 moves', () => {
    expect(tickScale.movesApart(409)).toBe(10);
  });

  test('should be twenty at 410 moves', () => {
    expect(tickScale.movesApart(410)).toBe(20);
  });

  test('should be twenty at 819 moves', () => {
    expect(tickScale.movesApart(819)).toBe(20);
  });

  test('should be fifty at 820 moves', () => {
    expect(tickScale.movesApart(820)).toBe(50);
  });

  test('should be fifty at 2049 moves', () => {
    expect(tickScale.movesApart(2049)).toBe(50);
  });

  test('should be a hundred at 2050 moves', () => {
    expect(tickScale.movesApart(2050)).toBe(100);
  });
});
