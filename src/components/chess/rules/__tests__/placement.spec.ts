import {maybe} from '@ryandur/sand';
import {placement} from '../placement';
import {pieces} from '../../pieces';
import {Rank, Square, squares} from '../../squares';

const standingOn = (square: Square): string =>
  maybe(placement.on(placement.starting, square).whenOccupied(pieces.named)).orElse('empty');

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

describe('a square of the placement', () => {
  test('should be named for the square and the piece standing on it', () => {
    expect(placement.on(placement.starting, 'g1').named()).toBe('g1, white knight');
  });

  test('should be named for the square and as empty when no piece stands on it', () => {
    expect(placement.on(placement.starting, 'e4').named()).toBe('e4, empty');
  });

  test('should draw the piece standing on it', () => {
    expect(placement.on(placement.starting, 'd8').whenOccupied(pieces.named)).toBe('black queen');
  });

  test('should draw nothing when no piece stands on it', () => {
    expect(placement.on(placement.starting, 'e4').whenOccupied(pieces.named)).toBeNull();
  });
});

describe('where a piece starts', () => {
  test('should be a square its own kind and side starts on', () => {
    expect(placement.startsOn({side: 'white', kind: 'pawn'}, 'e2')).toBe(true);
  });

  test('should not be a square the other side starts on', () => {
    expect(placement.startsOn({side: 'white', kind: 'pawn'}, 'e7')).toBe(false);
  });

  test('should not be a square another kind starts on', () => {
    expect(placement.startsOn({side: 'white', kind: 'knight'}, 'e2')).toBe(false);
  });

  test('should not be a square that starts empty', () => {
    expect(placement.startsOn({side: 'white', kind: 'pawn'}, 'e4')).toBe(false);
  });
});
