import {Move, Placement} from '../placement';
import {scoreSheet} from '../scoreSheet';

const twoMoves: readonly Move[] = [{from: 'g1', to: 'f3'}, {from: 'e7', to: 'e5'}];

describe('the rows of the score sheet', () => {
  test('should be none before the first move', () => {
    expect(scoreSheet.rowsOf([])).toEqual([]);
  });

  test('should hold White’s move alone until Black has moved', () => {
    expect(scoreSheet.rowsOf([{from: 'e2', to: 'e4'}]))
      .toEqual([{number: '1.', white: {notation: 'e4', words: 'pawn to e4'}}]);
  });

  test('should hold White’s move and Black’s side by side', () => {
    expect(scoreSheet.rowsOf(twoMoves)).toEqual([{
      number: '1.',
      white: {notation: 'Nf3', words: 'knight to f3'},
      black: {notation: 'e5', words: 'pawn to e5'}
    }]);
  });

  test('should write each move from where the pieces stood before it', () => {
    expect(scoreSheet.rowsOf([...twoMoves, {from: 'f3', to: 'e5'}])[1])
      .toEqual({number: '2.', white: {notation: 'Nxe5', words: 'knight on f3 takes on e5'}});
  });
});

describe('a move in notation', () => {
  const pawns: Placement = new Map([
    ['e4', {side: 'white', kind: 'pawn'}],
    ['d5', {side: 'black', kind: 'pawn'}]
  ]);

  test('should give a pawn no letter', () => {
    expect(scoreSheet.notationOf(pawns, {from: 'e4', to: 'e5'})).toBe('e5');
  });

  test('should name the file a pawn takes from', () => {
    expect(scoreSheet.notationOf(pawns, {from: 'e4', to: 'd5'})).toBe('exd5');
  });

  test('should give a king a K', () => {
    expect(scoreSheet.notationOf(new Map([['e1', {side: 'white', kind: 'king'}]]), {from: 'e1', to: 'e2'})).toBe('Ke2');
  });

  test('should give a queen a Q', () => {
    expect(scoreSheet.notationOf(new Map([['d1', {side: 'white', kind: 'queen'}]]), {from: 'd1', to: 'd4'})).toBe('Qd4');
  });

  test('should give a rook an R', () => {
    expect(scoreSheet.notationOf(new Map([['a1', {side: 'white', kind: 'rook'}]]), {from: 'a1', to: 'a4'})).toBe('Ra4');
  });

  test('should give a bishop a B', () => {
    expect(scoreSheet.notationOf(new Map([['c1', {side: 'white', kind: 'bishop'}]]), {from: 'c1', to: 'f4'})).toBe('Bf4');
  });

  test('should give a knight an N', () => {
    expect(scoreSheet.notationOf(new Map([['g1', {side: 'white', kind: 'knight'}]]), {from: 'g1', to: 'f3'})).toBe('Nf3');
  });
});

describe('a move that a like piece could also make', () => {
  const onOneRank: Placement = new Map([
    ['a1', {side: 'white', kind: 'rook'}],
    ['h1', {side: 'white', kind: 'rook'}]
  ]);
  const onOneFile: Placement = new Map([
    ['a1', {side: 'white', kind: 'rook'}],
    ['a5', {side: 'white', kind: 'rook'}]
  ]);

  test('should name the file the piece came from', () => {
    expect(scoreSheet.notationOf(onOneRank, {from: 'a1', to: 'd1'})).toBe('Rad1');
  });

  test('should name the rank when both stand on one file', () => {
    expect(scoreSheet.notationOf(onOneFile, {from: 'a1', to: 'a3'})).toBe('R1a3');
  });

  test('should name the whole square when neither the file nor the rank is enough', () => {
    const threeQueens: Placement = new Map([
      ['e4', {side: 'white', kind: 'queen'}],
      ['h4', {side: 'white', kind: 'queen'}],
      ['h1', {side: 'white', kind: 'queen'}]
    ]);

    expect(scoreSheet.notationOf(threeQueens, {from: 'h4', to: 'e1'})).toBe('Qh4e1');
  });

  test('should name the file before the x when it takes', () => {
    const withAPawnToTake: Placement = new Map([...onOneRank, ['d1', {side: 'black', kind: 'pawn'}]]);

    expect(scoreSheet.notationOf(withAPawnToTake, {from: 'a1', to: 'd1'})).toBe('Raxd1');
  });

  test('should say in words which square the piece came from', () => {
    expect(scoreSheet.wordsFor(onOneRank, {from: 'a1', to: 'd1'})).toBe('rook on a1 to d1');
  });

  test('should name neither when the like piece is blocked', () => {
    const blocked: Placement = new Map([...onOneRank, ['f1', {side: 'white', kind: 'bishop'}]]);

    expect(scoreSheet.notationOf(blocked, {from: 'a1', to: 'd1'})).toBe('Rd1');
  });

  test('should name neither when the like piece is the other side’s', () => {
    const otherSides: Placement = new Map([
      ['a1', {side: 'white', kind: 'rook'}],
      ['h1', {side: 'black', kind: 'rook'}]
    ]);

    expect(scoreSheet.notationOf(otherSides, {from: 'a1', to: 'd1'})).toBe('Rd1');
  });

  test('should name neither when the like piece is pinned to its king', () => {
    const pinned: Placement = new Map([
      ['e1', {side: 'white', kind: 'king'}],
      ['g1', {side: 'white', kind: 'knight'}],
      ['d2', {side: 'white', kind: 'knight'}],
      ['b4', {side: 'black', kind: 'bishop'}]
    ]);

    expect(scoreSheet.notationOf(pinned, {from: 'g1', to: 'f3'})).toBe('Nf3');
  });
});

describe('a move that attacks the other king', () => {
  const open: Placement = new Map([
    ['a1', {side: 'white', kind: 'rook'}],
    ['e8', {side: 'black', kind: 'king'}]
  ]);
  const shutIn: Placement = new Map([
    ['a1', {side: 'white', kind: 'rook'}],
    ['h8', {side: 'black', kind: 'king'}],
    ['g7', {side: 'black', kind: 'pawn'}],
    ['h7', {side: 'black', kind: 'pawn'}]
  ]);

  test('should end in a plus when it gives check', () => {
    expect(scoreSheet.notationOf(open, {from: 'a1', to: 'e1'})).toBe('Re1+');
  });

  test('should say in words that it gives check', () => {
    expect(scoreSheet.wordsFor(open, {from: 'a1', to: 'e1'})).toBe('rook to e1, check');
  });

  test('should end in a hash when it is checkmate', () => {
    expect(scoreSheet.notationOf(shutIn, {from: 'a1', to: 'a8'})).toBe('Ra8#');
  });

  test('should say in words that it is checkmate', () => {
    expect(scoreSheet.wordsFor(shutIn, {from: 'a1', to: 'a8'})).toBe('rook to a8, checkmate');
  });
});
