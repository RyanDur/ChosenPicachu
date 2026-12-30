import {sortedReach} from '../__test_support/sortedReach';
import {Placement} from '../piece';

describe('the reach of a knight', () => {
  test('should be two squares one way and one to the side', () => {
    const placed: Placement = new Map([['d4', {side: 'white', kind: 'knight'}]]);

    expect(sortedReach(placed, 'd4')).toEqual(['b3', 'b5', 'c2', 'c6', 'e2', 'e6', 'f3', 'f5']);
  });

  test('should stay on the board', () => {
    const placed: Placement = new Map([['a1', {side: 'white', kind: 'knight'}]]);

    expect(sortedReach(placed, 'a1')).toEqual(['b3', 'c2']);
  });

  test('should pass over other pieces, and leave out its own side’s', () => {
    const placed: Placement = new Map([
      ['a1', {side: 'white', kind: 'knight'}],
      ['a2', {side: 'white', kind: 'pawn'}],
      ['b1', {side: 'black', kind: 'pawn'}],
      ['b2', {side: 'black', kind: 'pawn'}],
      ['c2', {side: 'white', kind: 'pawn'}]
    ]);

    expect(sortedReach(placed, 'a1')).toEqual(['b3']);
  });

  test('should take in a piece of the other side', () => {
    const placed: Placement = new Map([
      ['a1', {side: 'white', kind: 'knight'}],
      ['b3', {side: 'black', kind: 'pawn'}]
    ]);

    expect(sortedReach(placed, 'a1')).toEqual(['b3', 'c2']);
  });
});
