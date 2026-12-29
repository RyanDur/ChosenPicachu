import {endings} from '../endings';
import {Piece} from '../../pieces';
import {Placement} from '../../rules';
import {Square} from '../../squares';

const kings: readonly (readonly [Square, Piece])[] = [
  ['e1', {side: 'white', kind: 'king'}], ['e8', {side: 'black', kind: 'king'}]
];

const endingWith = (...others: readonly (readonly [Square, Piece])[]): string => {
  const placed: Placement = new Map([...kings, ...others]);
  return endings.reachedOnTheBoard({placed, moves: [], turn: 'white'}).map(endings.said).orElse('The game goes on');
};

const tooFewPieces = 'Neither side has the pieces to give checkmate. The game is a draw.';

describe('too few pieces to give checkmate', () => {
  test('should end a game of two kings', () => {
    expect(endingWith()).toBe(tooFewPieces);
  });

  test('should end a game of a king and a knight against a king', () => {
    expect(endingWith(['b1', {side: 'white', kind: 'knight'}])).toBe(tooFewPieces);
  });

  test('should end a game of a king and a bishop against a king', () => {
    expect(endingWith(['c1', {side: 'white', kind: 'bishop'}])).toBe(tooFewPieces);
  });

  test('should end a game when every bishop stands on one color of square', () => {
    expect(endingWith(['c1', {side: 'white', kind: 'bishop'}], ['f8', {side: 'black', kind: 'bishop'}]))
      .toBe(tooFewPieces);
  });

  test('should let a game go on with bishops on both colors of square', () => {
    expect(endingWith(['c1', {side: 'white', kind: 'bishop'}], ['c8', {side: 'black', kind: 'bishop'}]))
      .toBe('The game goes on');
  });

  test('should let a game go on with two knights', () => {
    expect(endingWith(['b1', {side: 'white', kind: 'knight'}], ['g1', {side: 'white', kind: 'knight'}]))
      .toBe('The game goes on');
  });

  test('should let a game go on with a bishop and a knight', () => {
    expect(endingWith(['c1', {side: 'white', kind: 'bishop'}], ['b1', {side: 'white', kind: 'knight'}]))
      .toBe('The game goes on');
  });

  test('should let a game go on with one pawn', () => {
    expect(endingWith(['a2', {side: 'white', kind: 'pawn'}])).toBe('The game goes on');
  });

  test('should let a game go on with one rook', () => {
    expect(endingWith(['a1', {side: 'white', kind: 'rook'}])).toBe('The game goes on');
  });

  test('should let a game go on with one queen', () => {
    expect(endingWith(['d1', {side: 'white', kind: 'queen'}])).toBe('The game goes on');
  });

  test('should be said as a stalemate when the side to move has no move', () => {
    const placed: Placement = new Map<Square, Piece>([
      ['a8', {side: 'black', kind: 'king'}], ['b6', {side: 'white', kind: 'king'}], ['e5', {side: 'white', kind: 'bishop'}]
    ]);

    expect(endings.reachedOnTheBoard({placed, moves: [], turn: 'black'}).map(endings.said).orNull())
      .toBe('Stalemate. The game is a draw.');
  });
});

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
