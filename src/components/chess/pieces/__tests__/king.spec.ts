import {sortedReach} from '../__test_support/sortedReach';
import {Placement} from '../piece';

describe('the reach of a king', () => {
  test('should be the eight squares around him', () => {
    const placed: Placement = new Map([['d4', {side: 'white', kind: 'king'}]]);

    expect(sortedReach(placed, 'd4')).toEqual(['c3', 'c4', 'c5', 'd3', 'd5', 'e3', 'e4', 'e5']);
  });

  test('should stay on the board', () => {
    const placed: Placement = new Map([['a1', {side: 'white', kind: 'king'}]]);

    expect(sortedReach(placed, 'a1')).toEqual(['a2', 'b1', 'b2']);
  });

  test('should take in a piece of the other side, and leave out his own side’s', () => {
    const placed: Placement = new Map([
      ['a1', {side: 'white', kind: 'king'}],
      ['a2', {side: 'white', kind: 'pawn'}],
      ['b1', {side: 'black', kind: 'rook'}]
    ]);

    expect(sortedReach(placed, 'a1')).toEqual(['b1', 'b2']);
  });
});
