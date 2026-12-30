import {material} from '../material';
import {Piece} from '../../pieces';
import {Square} from '../../squares';

type PlacedPiece = readonly [Square, Piece];

const kings: readonly PlacedPiece[] = [['e1', {side: 'white', kind: 'king'}], ['e8', {side: 'black', kind: 'king'}]];

const whiteCanGiveCheckmate = (...others: readonly PlacedPiece[]): boolean =>
  material.canGiveCheckmate(new Map([...kings, ...others]), 'white');

const whiteKnight: PlacedPiece = ['b1', {side: 'white', kind: 'knight'}];
const whiteDarkBishop: PlacedPiece = ['c1', {side: 'white', kind: 'bishop'}];

describe('whether a side has the pieces to give checkmate', () => {
  test('should be no for a lone king, whatever the other side has', () => {
    expect(whiteCanGiveCheckmate(['d8', {side: 'black', kind: 'queen'}], ['a7', {side: 'black', kind: 'pawn'}]))
      .toBe(false);
  });

  test('should be yes for a king and a pawn', () => {
    expect(whiteCanGiveCheckmate(['a2', {side: 'white', kind: 'pawn'}])).toBe(true);
  });

  test('should be no for a lone knight against a lone king', () => {
    expect(whiteCanGiveCheckmate(whiteKnight)).toBe(false);
  });

  test('should be no for a lone knight against a queen, which can always take it or step away', () => {
    expect(whiteCanGiveCheckmate(whiteKnight, ['d8', {side: 'black', kind: 'queen'}])).toBe(false);
  });

  test('should be yes for a lone knight when a rook can shut its own king in', () => {
    expect(whiteCanGiveCheckmate(whiteKnight, ['a8', {side: 'black', kind: 'rook'}])).toBe(true);
  });

  test('should be yes for two knights', () => {
    expect(whiteCanGiveCheckmate(whiteKnight, ['g1', {side: 'white', kind: 'knight'}])).toBe(true);
  });

  test('should be no for a bishop against a rook', () => {
    expect(whiteCanGiveCheckmate(whiteDarkBishop, ['a8', {side: 'black', kind: 'rook'}])).toBe(false);
  });

  test('should be no for a bishop against a bishop on the same color of square', () => {
    expect(whiteCanGiveCheckmate(whiteDarkBishop, ['f8', {side: 'black', kind: 'bishop'}])).toBe(false);
  });

  test('should be yes for a bishop against a bishop on the other color of square', () => {
    expect(whiteCanGiveCheckmate(whiteDarkBishop, ['c8', {side: 'black', kind: 'bishop'}])).toBe(true);
  });

  test('should be yes for a bishop when a knight can shut its own king in', () => {
    expect(whiteCanGiveCheckmate(whiteDarkBishop, ['b8', {side: 'black', kind: 'knight'}])).toBe(true);
  });

  test('should be yes for a bishop when a pawn can shut its own king in', () => {
    expect(whiteCanGiveCheckmate(whiteDarkBishop, ['a7', {side: 'black', kind: 'pawn'}])).toBe(true);
  });

  test('should be yes for a pair of bishops', () => {
    expect(whiteCanGiveCheckmate(whiteDarkBishop, ['f1', {side: 'white', kind: 'bishop'}])).toBe(true);
  });

  test('should be yes for a bishop and a knight', () => {
    expect(whiteCanGiveCheckmate(whiteDarkBishop, whiteKnight)).toBe(true);
  });
});
