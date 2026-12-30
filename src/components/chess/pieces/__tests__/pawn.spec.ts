import {sortedReach} from '../__test_support/sortedReach';
import {Placement} from '../piece';

describe('the reach of a pawn', () => {
  test('should be one square or two from White’s starting square', () => {
    const placed: Placement = new Map([['e2', {side: 'white', kind: 'pawn'}]]);

    expect(sortedReach(placed, 'e2')).toEqual(['e3', 'e4']);
  });

  test('should be one square or two from Black’s starting square, the other way', () => {
    const placed: Placement = new Map([['e7', {side: 'black', kind: 'pawn'}]]);

    expect(sortedReach(placed, 'e7')).toEqual(['e5', 'e6']);
  });

  test('should be one square once White’s is off its starting square', () => {
    const placed: Placement = new Map([['e3', {side: 'white', kind: 'pawn'}]]);

    expect(sortedReach(placed, 'e3')).toEqual(['e4']);
  });

  test('should be one square once Black’s is off its starting square', () => {
    const placed: Placement = new Map([['e6', {side: 'black', kind: 'pawn'}]]);

    expect(sortedReach(placed, 'e6')).toEqual(['e5']);
  });

  test('should be one square from the other side’s starting square', () => {
    const placed: Placement = new Map([['e7', {side: 'white', kind: 'pawn'}]]);

    expect(sortedReach(placed, 'e7')).toEqual(['e8']);
  });

  test('should be nothing with the other side’s piece straight ahead', () => {
    const placed: Placement = new Map([
      ['e2', {side: 'white', kind: 'pawn'}],
      ['e3', {side: 'black', kind: 'knight'}]
    ]);

    expect(sortedReach(placed, 'e2')).toEqual([]);
  });

  test('should be nothing with a piece of its own side straight ahead', () => {
    const placed: Placement = new Map([
      ['e2', {side: 'white', kind: 'pawn'}],
      ['e3', {side: 'white', kind: 'knight'}]
    ]);

    expect(sortedReach(placed, 'e2')).toEqual([]);
  });

  test('should stop at one square when the second is taken up', () => {
    const placed: Placement = new Map([
      ['e2', {side: 'white', kind: 'pawn'}],
      ['e4', {side: 'black', kind: 'pawn'}]
    ]);

    expect(sortedReach(placed, 'e2')).toEqual(['e3']);
  });

  test('should take in the other side’s pieces one square forward on White’s diagonals', () => {
    const placed: Placement = new Map([
      ['e4', {side: 'white', kind: 'pawn'}],
      ['d5', {side: 'black', kind: 'pawn'}],
      ['f5', {side: 'black', kind: 'rook'}]
    ]);

    expect(sortedReach(placed, 'e4')).toEqual(['d5', 'e5', 'f5']);
  });

  test('should take in the other side’s pieces one square forward on Black’s diagonals', () => {
    const placed: Placement = new Map([
      ['e5', {side: 'black', kind: 'pawn'}],
      ['d4', {side: 'white', kind: 'pawn'}],
      ['f4', {side: 'white', kind: 'rook'}]
    ]);

    expect(sortedReach(placed, 'e5')).toEqual(['d4', 'e4', 'f4']);
  });

  test('should leave out its own side’s pieces on its diagonals', () => {
    const placed: Placement = new Map([
      ['e4', {side: 'white', kind: 'pawn'}],
      ['d5', {side: 'white', kind: 'pawn'}]
    ]);

    expect(sortedReach(placed, 'e4')).toEqual(['e5']);
  });

  test('should have one diagonal on the a file', () => {
    const placed: Placement = new Map([
      ['a4', {side: 'white', kind: 'pawn'}],
      ['b5', {side: 'black', kind: 'pawn'}],
      ['h5', {side: 'black', kind: 'pawn'}]
    ]);

    expect(sortedReach(placed, 'a4')).toEqual(['a5', 'b5']);
  });

  test('should have one diagonal on the h file', () => {
    const placed: Placement = new Map([
      ['h5', {side: 'black', kind: 'pawn'}],
      ['g4', {side: 'white', kind: 'pawn'}],
      ['a4', {side: 'white', kind: 'pawn'}]
    ]);

    expect(sortedReach(placed, 'h5')).toEqual(['g4', 'h4']);
  });

  test('should be nothing on White’s last row', () => {
    const placed: Placement = new Map([['e8', {side: 'white', kind: 'pawn'}]]);

    expect(sortedReach(placed, 'e8')).toEqual([]);
  });

  test('should be nothing on Black’s last row', () => {
    const placed: Placement = new Map([['e1', {side: 'black', kind: 'pawn'}]]);

    expect(sortedReach(placed, 'e1')).toEqual([]);
  });
});
