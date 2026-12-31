import {uciMoves} from '../uciMoves';

describe('the moves Lichess sends and takes', () => {
  test('should be read in the order they were played', () => {
    expect(uciMoves.readFrom('e2e4 g8f6').orNull()).toEqual([{from: 'e2', to: 'e4'}, {from: 'g8', to: 'f6'}]);
  });

  test('should be none before the first move', () => {
    expect(uciMoves.readFrom('').orNull()).toEqual([]);
  });

  test('should read castling as the king’s own two squares', () => {
    expect(uciMoves.readFrom('e1g1').orNull()).toEqual([{from: 'e1', to: 'g1'}]);
  });

  test('should say what a pawn becomes', () => {
    expect(uciMoves.readFrom('e7e8n').orNull()).toEqual([{from: 'e7', to: 'e8', becomes: 'knight'}]);
  });

  test('should not let a pawn become a king', () => {
    expect(uciMoves.readFrom('e7e8k').orNull()).toEqual([{from: 'e7', to: 'e8'}]);
  });

  test('should not let a pawn stay a pawn', () => {
    expect(uciMoves.readFrom('e7e8p').orNull()).toEqual([{from: 'e7', to: 'e8'}]);
  });

  test('should say what a pawn becomes in small letters only', () => {
    expect(uciMoves.readFrom('e7e8Q').orNull()).toEqual([{from: 'e7', to: 'e8'}]);
  });

  test('should be written as the two squares', () => {
    expect(uciMoves.written({from: 'e2', to: 'e4'})).toBe('e2e4');
  });

  test('should be written with what a pawn becomes', () => {
    expect(uciMoves.written({from: 'e7', to: 'e8', becomes: 'knight'})).toBe('e7e8n');
  });

  test('should not be read at all when one of them names no square', () => {
    expect(uciMoves.readFrom('e2e4 z9f6').orNull()).toBeNull();
  });
});
