import {sortedReach} from '../__test_support/sortedReach';
import {Placement} from '../piece';

describe('the reach of a queen', () => {
  test('should be her row, her column and both her diagonals when nothing is in the way', () => {
    const placed: Placement = new Map([['d1', {side: 'white', kind: 'queen'}]]);

    expect(sortedReach(placed, 'd1')).toEqual([
      'a1', 'a4', 'b1', 'b3', 'c1', 'c2', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7', 'd8',
      'e1', 'e2', 'f1', 'f3', 'g1', 'g4', 'h1', 'h5'
    ]);
  });
});
