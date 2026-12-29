import {maybe} from '@ryandur/sand';
import {fen} from '../fen';
import {pieces} from '../pieces';
import {placement} from '../placement';
import {Rank, squares} from '../squares';

const afterOneMove = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1';

const alongRank = (rank: Rank, written: string): readonly string[] => fen.readFrom(written)
  .map(({placed}) => squares.onRank(rank)
    .map(square => maybe(placement.on(placed, square).whenOccupied(pieces.named)).orElse('empty')))
  .orElse([]);

const movesPlayedIn = (written: string): number | null =>
  fen.readFrom(written).map(({movesPlayed}) => movesPlayed).orNull();

const isRead = (written: string): boolean => fen.readFrom(written).map(() => true).orElse(false);

describe('a position written in Forsyth–Edwards Notation', () => {
  test('should stand each white piece on its square, a to h', () => {
    expect(alongRank(1, afterOneMove)).toEqual([
      'white rook', 'white knight', 'white bishop', 'white queen',
      'white king', 'white bishop', 'white knight', 'white rook'
    ]);
  });

  test('should stand each black piece on its square, a to h', () => {
    expect(alongRank(8, afterOneMove)).toEqual([
      'black rook', 'black knight', 'black bishop', 'black queen',
      'black king', 'black bishop', 'black knight', 'black rook'
    ]);
  });

  test('should leave as many squares empty as its numbers say', () => {
    expect(alongRank(4, afterOneMove)).toEqual([
      'empty', 'empty', 'empty', 'empty', 'white pawn', 'empty', 'empty', 'empty'
    ]);
  });

  test('should say whose turn it is', () => {
    expect(fen.readFrom(afterOneMove).map(({turn}) => turn).orNull()).toBe('black');
  });

  test('should count no moves before the first', () => {
    expect(movesPlayedIn('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1')).toBe(0);
  });

  test('should count White’s move when Black is to answer it', () => {
    expect(movesPlayedIn(afterOneMove)).toBe(1);
  });

  test('should count both sides’ moves when White is to move', () => {
    expect(movesPlayedIn('rnbqkb1r/pp2pppp/3p1n2/8/3NP3/8/PPP2PPP/RNBQKB1R w KQkq - 1 5')).toBe(8);
  });

  test('should not be read when a row has too few squares', () => {
    expect(isRead('rnbqkbnr/pppppppp/8/8/4P2/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1')).toBe(false);
  });

  test('should not be read when a letter names no piece', () => {
    expect(isRead('xnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1')).toBe(false);
  });

  test('should not be read when the side to move is a capital letter', () => {
    expect(isRead('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR W KQkq - 0 1')).toBe(false);
  });

  test('should not be read when a row is missing', () => {
    expect(isRead('rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP b KQkq - 0 1')).toBe(false);
  });

  test('should not be read without the number of the move', () => {
    expect(isRead('rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq -')).toBe(false);
  });
});
