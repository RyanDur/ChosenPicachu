import {Move} from '../../move';
import {Placement} from '../../pieces';
import {scoreSheet} from '../scoreSheet';

const twoMoves: readonly Move[] = [{from: 'g1', to: 'f3'}, {from: 'e7', to: 'e5'}];

describe('the rows of the score sheet', () => {
  const rowsWritten = (moves: readonly Move[]) => scoreSheet.of(moves).rows
    .map(({moveNumber, white, whenBlackMoved}) => ({moveNumber, white, black: whenBlackMoved(move => move)}));

  test('should be none before the first move', () => {
    expect(rowsWritten([])).toEqual([]);
  });

  test('should hold White’s move alone until Black has moved', () => {
    expect(rowsWritten([{from: 'e2', to: 'e4'}])).toEqual([{
      moveNumber: '1.',
      white: {notation: 'e4', words: 'pawn to e4', formal: 'Pawn to King four'},
      black: null
    }]);
  });

  test('should hold White’s move and Black’s side by side', () => {
    expect(rowsWritten(twoMoves)).toEqual([{
      moveNumber: '1.',
      white: {notation: 'Nf3', words: 'knight to f3', formal: 'Knight to King’s Bishop three'},
      black: {notation: 'e5', words: 'pawn to e5', formal: 'Pawn to King four'}
    }]);
  });

  test('should write each move from where the pieces stood before it', () => {
    expect(rowsWritten([...twoMoves, {from: 'f3', to: 'e5'}])[1])
      .toEqual({
        moveNumber: '2.',
        white: {notation: 'Nxe5', words: 'knight on f3 takes on e5', formal: 'Knight takes Pawn'},
        black: null
      });
  });
});

describe('a pawn’s move to the last row', () => {
  const placed: Placement = new Map([['b7', {side: 'white', kind: 'pawn'}], ['c8', {side: 'black', kind: 'rook'}]]);

  test('should end with an equals sign and the letter of the piece it became', () => {
    expect(scoreSheet.written(placed, {from: 'b7', to: 'b8', becomes: 'queen'}).notation).toBe('b8=Q');
  });

  test('should say in words what it became', () => {
    expect(scoreSheet.written(placed, {from: 'b7', to: 'b8', becomes: 'knight'}).words)
      .toBe('pawn to b8, becoming a knight');
  });

  test('should name what it became after what it took', () => {
    expect(scoreSheet.written(placed, {from: 'b7', to: 'c8', becomes: 'rook'}).notation).toBe('bxc8=R');
  });

  test('should name what it became before the check it gives', () => {
    const placementWithKing: Placement =
      new Map([['b7', {side: 'white', kind: 'pawn'}], ['e8', {side: 'black', kind: 'king'}]]);

    expect(scoreSheet.written(placementWithKing, {from: 'b7', to: 'b8', becomes: 'queen'}))
      .toEqual({
        notation: 'b8=Q+',
        words: 'pawn to b8, becoming a queen, check',
        formal: 'Pawn to Queen’s Knight eight, becoming a Queen, check'
      });
  });
});

describe('taking in passing', () => {
  const placed: Placement = new Map([['e5', {side: 'white', kind: 'pawn'}], ['d5', {side: 'black', kind: 'pawn'}]]);

  test('should be written as any other take', () => {
    expect(scoreSheet.written(placed, {from: 'e5', to: 'd6'}).notation).toBe('exd6');
  });

  test('should say in words that it was in passing', () => {
    expect(scoreSheet.written(placed, {from: 'e5', to: 'd6'}).words).toBe('pawn on e5 takes on d6 in passing');
  });

  test('should keep a move from being checkmate when it is the only answer', () => {
    const cornered: Placement = new Map([
      ['c4', {side: 'white', kind: 'king'}], ['e5', {side: 'white', kind: 'pawn'}],
      ['d7', {side: 'black', kind: 'pawn'}], ['e6', {side: 'black', kind: 'pawn'}],
      ['b1', {side: 'black', kind: 'rook'}], ['h3', {side: 'black', kind: 'rook'}],
      ['b6', {side: 'black', kind: 'bishop'}]
    ]);

    expect(scoreSheet.written(cornered, {from: 'd7', to: 'd5'}).notation).toBe('d5+');
  });
});

describe('castling', () => {
  const placed: Placement = new Map([
    ['e1', {side: 'white', kind: 'king'}], ['h1', {side: 'white', kind: 'rook'}], ['a1', {side: 'white', kind: 'rook'}]
  ]);

  test('should be two Os on the king’s side', () => {
    expect(scoreSheet.written(placed, {from: 'e1', to: 'g1'}).notation).toBe('O-O');
  });

  test('should be three Os on the queen’s side', () => {
    expect(scoreSheet.written(placed, {from: 'e1', to: 'c1'}).notation).toBe('O-O-O');
  });

  test('should say in words which side', () => {
    expect(scoreSheet.written(placed, {from: 'e1', to: 'c1'}).words).toBe('castles on the queen’s side');
  });

  test('should end with the check its rook gives', () => {
    expect(scoreSheet.written(new Map([...placed, ['f8', {side: 'black', kind: 'king'}]]), {from: 'e1', to: 'g1'}))
      .toEqual({
        notation: 'O-O+',
        words: 'castles on the king’s side, check',
        formal: 'Castles on the King’s side, check'
      });
  });
});
