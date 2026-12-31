import {Board, board} from '../board';

const placed: Board = new Map([
  ['e1', {side: 'white', kind: 'king'}],
  ['a7', {side: 'white', kind: 'pawn'}],
  ['e8', {side: 'black', kind: 'king'}]
]);

describe('a board', () => {
  test('should say which piece stands on a square', () => {
    expect(board.pieceOn(placed, 'a7').orNull()).toEqual({side: 'white', kind: 'pawn'});
  });

  test('should say that no piece stands on an empty square', () => {
    expect(board.pieceOn(placed, 'a8').orNull()).toBeNull();
  });

  test('should call a square with no piece empty', () => {
    expect(board.isEmpty(placed, 'a8')).toBe(true);
  });

  test('should not call a square with a piece empty', () => {
    expect(board.isEmpty(placed, 'a7')).toBe(false);
  });

  test('should know a pawn', () => {
    expect(board.isPawn(placed, 'a7')).toBe(true);
  });

  test('should not take another piece for a pawn', () => {
    expect(board.isPawn(placed, 'e1')).toBe(false);
  });

  test('should not find a pawn on an empty square', () => {
    expect(board.isPawn(placed, 'a8')).toBe(false);
  });

  test('should say where every piece stands', () => {
    expect(board.everyPiece(placed)).toEqual([
      {side: 'white', kind: 'king', square: 'e1'},
      {side: 'white', kind: 'pawn', square: 'a7'},
      {side: 'black', kind: 'king', square: 'e8'}
    ]);
  });

  test('should say where one side’s pieces stand', () => {
    expect(board.piecesOf(placed, 'white')).toEqual([
      {side: 'white', kind: 'king', square: 'e1'},
      {side: 'white', kind: 'pawn', square: 'a7'}
    ]);
  });
});
