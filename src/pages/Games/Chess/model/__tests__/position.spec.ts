import {position} from '../position';
import {pieces} from '../pieces';
import {Rank, Square, squares} from '../squares';

const standingOn = (square: Square): string =>
  position.pieceOn(position.starting, square).map(pieces.named).orElse('empty');

const alongRank = (rank: Rank): readonly string[] => squares.onRank(rank).map(standingOn);

const backRow = ['rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook'];

describe('the starting position', () => {
  test('should set White’s back row on rank 1, a to h', () => {
    expect(alongRank(1)).toEqual(backRow.map(kind => `white ${kind}`));
  });

  test('should set White’s pawns on rank 2', () => {
    expect(alongRank(2)).toEqual(Array(8).fill('white pawn'));
  });

  test('should leave ranks 3 to 6 empty', () => {
    expect([...alongRank(3), ...alongRank(4), ...alongRank(5), ...alongRank(6)]).toEqual(Array(32).fill('empty'));
  });

  test('should set Black’s pawns on rank 7', () => {
    expect(alongRank(7)).toEqual(Array(8).fill('black pawn'));
  });

  test('should set Black’s back row on rank 8, a to h', () => {
    expect(alongRank(8)).toEqual(backRow.map(kind => `black ${kind}`));
  });

  test('should stand the white queen on a light square', () => {
    expect([standingOn('d1'), squares.shadeOf('d1')]).toEqual(['white queen', 'light']);
  });

  test('should stand the black queen on a dark square, on the same row', () => {
    expect([standingOn('d8'), squares.shadeOf('d8')]).toEqual(['black queen', 'dark']);
  });
});
