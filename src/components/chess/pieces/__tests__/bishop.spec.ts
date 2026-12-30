import {sortedReach} from '../__test_support/sortedReach';
import {Placement} from '../piece';

describe('the reach of a bishop', () => {
  test('should be both its diagonals when nothing is in the way', () => {
    const placed: Placement = new Map([['d4', {side: 'white', kind: 'bishop'}]]);

    expect(sortedReach(placed, 'd4')).toEqual([
      'a1', 'a7', 'b2', 'b6', 'c3', 'c5', 'e3', 'e5', 'f2', 'f6', 'g1', 'g7', 'h8'
    ]);
  });

  test('should stop before its own side’s piece, and at the first of the other side’s', () => {
    const placed: Placement = new Map([
      ['c1', {side: 'white', kind: 'bishop'}],
      ['b2', {side: 'white', kind: 'pawn'}],
      ['f4', {side: 'black', kind: 'pawn'}]
    ]);

    expect(sortedReach(placed, 'c1')).toEqual(['d2', 'e3', 'f4']);
  });
});
