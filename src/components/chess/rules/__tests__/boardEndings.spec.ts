import {Maybe} from '@ryandur/sand';
import {arbiter} from '../arbiter';
import {gameState} from '../gameState';
import {Standing} from '../standing';
import {endings} from '../../endings';
import {Piece, Board, OccupiedSquare} from '../../pieces';
import {Square} from '../../squares';

const kings: readonly OccupiedSquare[] = [
  ['e1', {side: 'white', kind: 'king'}], ['e8', {side: 'black', kind: 'king'}]
];

const endingOf = (standing: Standing): Maybe<string> =>
  gameState.endingIn(arbiter.stateOf(standing, {})).map(endings.said);

const endingWith = (...others: readonly OccupiedSquare[]): string => {
  const placed: Board = new Map([...kings, ...others]);
  return endingOf({placed, moves: [], turn: 'white'}).orElse('The game goes on');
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
    const placed: Board = new Map<Square, Piece>([
      ['a8', {side: 'black', kind: 'king'}], ['b6', {side: 'white', kind: 'king'}], ['e5', {side: 'white', kind: 'bishop'}]
    ]);

    expect(endingOf({placed, moves: [], turn: 'black'}).orNull())
      .toBe('Stalemate. The game is a draw.');
  });
});
