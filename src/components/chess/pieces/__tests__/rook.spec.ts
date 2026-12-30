import {sortedReach} from '../__test_support/sortedReach';
import {Placement} from '../piece';

describe('the reach of a rook', () => {
  test('should be its whole row and column when nothing is in the way', () => {
    const placed: Placement = new Map([['d4', {side: 'white', kind: 'rook'}]]);

    expect(sortedReach(placed, 'd4')).toEqual([
      'a4', 'b4', 'c4', 'd1', 'd2', 'd3', 'd5', 'd6', 'd7', 'd8', 'e4', 'f4', 'g4', 'h4'
    ]);
  });

  test('should stop before a piece of its own side', () => {
    const placed: Placement = new Map([
      ['a1', {side: 'white', kind: 'rook'}],
      ['a4', {side: 'white', kind: 'pawn'}],
      ['b1', {side: 'white', kind: 'knight'}]
    ]);

    expect(sortedReach(placed, 'a1')).toEqual(['a2', 'a3']);
  });

  test('should take in the first piece of the other side, and nothing past it', () => {
    const placed: Placement = new Map([
      ['a1', {side: 'white', kind: 'rook'}],
      ['a3', {side: 'black', kind: 'pawn'}],
      ['a5', {side: 'black', kind: 'pawn'}],
      ['b1', {side: 'white', kind: 'knight'}]
    ]);

    expect(sortedReach(placed, 'a1')).toEqual(['a2', 'a3']);
  });

  test('should be no square at all when its own side hems it in', () => {
    const placed: Placement = new Map([
      ['a1', {side: 'white', kind: 'rook'}],
      ['a2', {side: 'white', kind: 'pawn'}],
      ['b1', {side: 'white', kind: 'knight'}]
    ]);

    expect(sortedReach(placed, 'a1')).toEqual([]);
  });
});
