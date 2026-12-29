import {Placement} from '../placement';
import {reach} from '../reach';
import {Square} from '../../squares';

const sorted = (reached: readonly Square[]): readonly Square[] => [...reached].sort();

describe('the reach of a rook', () => {
  test('should be its whole row and column when nothing is in the way', () => {
    const placed: Placement = new Map([['d4', {side: 'white', kind: 'rook'}]]);

    expect(sorted(reach.of(placed, 'd4'))).toEqual([
      'a4', 'b4', 'c4', 'd1', 'd2', 'd3', 'd5', 'd6', 'd7', 'd8', 'e4', 'f4', 'g4', 'h4'
    ]);
  });

  test('should stop before a piece of its own side', () => {
    const placed: Placement = new Map([
      ['a1', {side: 'white', kind: 'rook'}],
      ['a4', {side: 'white', kind: 'pawn'}],
      ['b1', {side: 'white', kind: 'knight'}]
    ]);

    expect(sorted(reach.of(placed, 'a1'))).toEqual(['a2', 'a3']);
  });

  test('should take in the first piece of the other side, and nothing past it', () => {
    const placed: Placement = new Map([
      ['a1', {side: 'white', kind: 'rook'}],
      ['a3', {side: 'black', kind: 'pawn'}],
      ['a5', {side: 'black', kind: 'pawn'}],
      ['b1', {side: 'white', kind: 'knight'}]
    ]);

    expect(sorted(reach.of(placed, 'a1'))).toEqual(['a2', 'a3']);
  });

  test('should be no square at all when its own side hems it in', () => {
    const placed: Placement = new Map([
      ['a1', {side: 'white', kind: 'rook'}],
      ['a2', {side: 'white', kind: 'pawn'}],
      ['b1', {side: 'white', kind: 'knight'}]
    ]);

    expect(reach.of(placed, 'a1')).toEqual([]);
  });
});

describe('the reach of a bishop', () => {
  test('should be both its diagonals when nothing is in the way', () => {
    const placed: Placement = new Map([['d4', {side: 'white', kind: 'bishop'}]]);

    expect(sorted(reach.of(placed, 'd4'))).toEqual([
      'a1', 'a7', 'b2', 'b6', 'c3', 'c5', 'e3', 'e5', 'f2', 'f6', 'g1', 'g7', 'h8'
    ]);
  });

  test('should stop before its own side’s piece, and at the first of the other side’s', () => {
    const placed: Placement = new Map([
      ['c1', {side: 'white', kind: 'bishop'}],
      ['b2', {side: 'white', kind: 'pawn'}],
      ['f4', {side: 'black', kind: 'pawn'}]
    ]);

    expect(sorted(reach.of(placed, 'c1'))).toEqual(['d2', 'e3', 'f4']);
  });
});

describe('the reach of a queen', () => {
  test('should be her row, her column and both her diagonals when nothing is in the way', () => {
    const placed: Placement = new Map([['d1', {side: 'white', kind: 'queen'}]]);

    expect(sorted(reach.of(placed, 'd1'))).toEqual([
      'a1', 'a4', 'b1', 'b3', 'c1', 'c2', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7', 'd8',
      'e1', 'e2', 'f1', 'f3', 'g1', 'g4', 'h1', 'h5'
    ]);
  });
});

describe('the reach of a knight', () => {
  test('should be two squares one way and one to the side', () => {
    const placed: Placement = new Map([['d4', {side: 'white', kind: 'knight'}]]);

    expect(sorted(reach.of(placed, 'd4'))).toEqual(['b3', 'b5', 'c2', 'c6', 'e2', 'e6', 'f3', 'f5']);
  });

  test('should stay on the board', () => {
    const placed: Placement = new Map([['a1', {side: 'white', kind: 'knight'}]]);

    expect(sorted(reach.of(placed, 'a1'))).toEqual(['b3', 'c2']);
  });

  test('should pass over other pieces, and leave out its own side’s', () => {
    const placed: Placement = new Map([
      ['a1', {side: 'white', kind: 'knight'}],
      ['a2', {side: 'white', kind: 'pawn'}],
      ['b1', {side: 'black', kind: 'pawn'}],
      ['b2', {side: 'black', kind: 'pawn'}],
      ['c2', {side: 'white', kind: 'pawn'}]
    ]);

    expect(sorted(reach.of(placed, 'a1'))).toEqual(['b3']);
  });

  test('should take in a piece of the other side', () => {
    const placed: Placement = new Map([
      ['a1', {side: 'white', kind: 'knight'}],
      ['b3', {side: 'black', kind: 'pawn'}]
    ]);

    expect(sorted(reach.of(placed, 'a1'))).toEqual(['b3', 'c2']);
  });
});

describe('the reach of a king', () => {
  test('should be the eight squares around him', () => {
    const placed: Placement = new Map([['d4', {side: 'white', kind: 'king'}]]);

    expect(sorted(reach.of(placed, 'd4'))).toEqual(['c3', 'c4', 'c5', 'd3', 'd5', 'e3', 'e4', 'e5']);
  });

  test('should stay on the board', () => {
    const placed: Placement = new Map([['a1', {side: 'white', kind: 'king'}]]);

    expect(sorted(reach.of(placed, 'a1'))).toEqual(['a2', 'b1', 'b2']);
  });

  test('should take in a piece of the other side, and leave out his own side’s', () => {
    const placed: Placement = new Map([
      ['a1', {side: 'white', kind: 'king'}],
      ['a2', {side: 'white', kind: 'pawn'}],
      ['b1', {side: 'black', kind: 'rook'}]
    ]);

    expect(sorted(reach.of(placed, 'a1'))).toEqual(['b1', 'b2']);
  });
});

describe('the reach of a pawn', () => {
  test('should be one square or two from White’s starting square', () => {
    const placed: Placement = new Map([['e2', {side: 'white', kind: 'pawn'}]]);

    expect(sorted(reach.of(placed, 'e2'))).toEqual(['e3', 'e4']);
  });

  test('should be one square or two from Black’s starting square, the other way', () => {
    const placed: Placement = new Map([['e7', {side: 'black', kind: 'pawn'}]]);

    expect(sorted(reach.of(placed, 'e7'))).toEqual(['e5', 'e6']);
  });

  test('should be one square once White’s is off its starting square', () => {
    const placed: Placement = new Map([['e3', {side: 'white', kind: 'pawn'}]]);

    expect(sorted(reach.of(placed, 'e3'))).toEqual(['e4']);
  });

  test('should be one square once Black’s is off its starting square', () => {
    const placed: Placement = new Map([['e6', {side: 'black', kind: 'pawn'}]]);

    expect(sorted(reach.of(placed, 'e6'))).toEqual(['e5']);
  });

  test('should be one square from the other side’s starting square', () => {
    const placed: Placement = new Map([['e7', {side: 'white', kind: 'pawn'}]]);

    expect(sorted(reach.of(placed, 'e7'))).toEqual(['e8']);
  });

  test('should be nothing with the other side’s piece straight ahead', () => {
    const placed: Placement = new Map([
      ['e2', {side: 'white', kind: 'pawn'}],
      ['e3', {side: 'black', kind: 'knight'}]
    ]);

    expect(reach.of(placed, 'e2')).toEqual([]);
  });

  test('should be nothing with a piece of its own side straight ahead', () => {
    const placed: Placement = new Map([
      ['e2', {side: 'white', kind: 'pawn'}],
      ['e3', {side: 'white', kind: 'knight'}]
    ]);

    expect(reach.of(placed, 'e2')).toEqual([]);
  });

  test('should stop at one square when the second is taken up', () => {
    const placed: Placement = new Map([
      ['e2', {side: 'white', kind: 'pawn'}],
      ['e4', {side: 'black', kind: 'pawn'}]
    ]);

    expect(sorted(reach.of(placed, 'e2'))).toEqual(['e3']);
  });

  test('should take in the other side’s pieces one square forward on White’s diagonals', () => {
    const placed: Placement = new Map([
      ['e4', {side: 'white', kind: 'pawn'}],
      ['d5', {side: 'black', kind: 'pawn'}],
      ['f5', {side: 'black', kind: 'rook'}]
    ]);

    expect(sorted(reach.of(placed, 'e4'))).toEqual(['d5', 'e5', 'f5']);
  });

  test('should take in the other side’s pieces one square forward on Black’s diagonals', () => {
    const placed: Placement = new Map([
      ['e5', {side: 'black', kind: 'pawn'}],
      ['d4', {side: 'white', kind: 'pawn'}],
      ['f4', {side: 'white', kind: 'rook'}]
    ]);

    expect(sorted(reach.of(placed, 'e5'))).toEqual(['d4', 'e4', 'f4']);
  });

  test('should leave out its own side’s pieces on its diagonals', () => {
    const placed: Placement = new Map([
      ['e4', {side: 'white', kind: 'pawn'}],
      ['d5', {side: 'white', kind: 'pawn'}]
    ]);

    expect(sorted(reach.of(placed, 'e4'))).toEqual(['e5']);
  });

  test('should have one diagonal on the a file', () => {
    const placed: Placement = new Map([
      ['a4', {side: 'white', kind: 'pawn'}],
      ['b5', {side: 'black', kind: 'pawn'}],
      ['h5', {side: 'black', kind: 'pawn'}]
    ]);

    expect(sorted(reach.of(placed, 'a4'))).toEqual(['a5', 'b5']);
  });

  test('should have one diagonal on the h file', () => {
    const placed: Placement = new Map([
      ['h5', {side: 'black', kind: 'pawn'}],
      ['g4', {side: 'white', kind: 'pawn'}],
      ['a4', {side: 'white', kind: 'pawn'}]
    ]);

    expect(sorted(reach.of(placed, 'h5'))).toEqual(['g4', 'h4']);
  });

  test('should be nothing on White’s last row', () => {
    const placed: Placement = new Map([['e8', {side: 'white', kind: 'pawn'}]]);

    expect(reach.of(placed, 'e8')).toEqual([]);
  });

  test('should be nothing on Black’s last row', () => {
    const placed: Placement = new Map([['e1', {side: 'black', kind: 'pawn'}]]);

    expect(reach.of(placed, 'e1')).toEqual([]);
  });
});
