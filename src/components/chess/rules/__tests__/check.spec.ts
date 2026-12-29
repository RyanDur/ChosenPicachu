import {check} from '../check';
import {Placement} from '../placement';

describe('check', () => {
  test('should be on a side whose king a piece of the other side reaches', () => {
    const placed: Placement = new Map([
      ['e1', {side: 'white', kind: 'king'}],
      ['e8', {side: 'black', kind: 'rook'}]
    ]);

    expect(check.isOn(placed, 'white')).toBe(true);
  });

  test('should be on Black as well as White', () => {
    const placed: Placement = new Map([
      ['e8', {side: 'black', kind: 'king'}],
      ['b5', {side: 'white', kind: 'bishop'}]
    ]);

    expect(check.isOn(placed, 'black')).toBe(true);
  });

  test('should not be on a side whose king is shielded', () => {
    const placed: Placement = new Map([
      ['e1', {side: 'white', kind: 'king'}],
      ['e2', {side: 'white', kind: 'bishop'}],
      ['e8', {side: 'black', kind: 'rook'}]
    ]);

    expect(check.isOn(placed, 'white')).toBe(false);
  });

  test('should not be on a side for its own pieces', () => {
    const placed: Placement = new Map([
      ['e1', {side: 'white', kind: 'king'}],
      ['e8', {side: 'white', kind: 'rook'}]
    ]);

    expect(check.isOn(placed, 'white')).toBe(false);
  });

  test('should not be on the side whose piece gives it', () => {
    const placed: Placement = new Map([
      ['a1', {side: 'white', kind: 'king'}],
      ['e1', {side: 'white', kind: 'rook'}],
      ['e8', {side: 'black', kind: 'king'}]
    ]);

    expect(check.isOn(placed, 'white')).toBe(false);
  });

  test('should come from a pawn on its diagonal', () => {
    const placed: Placement = new Map([
      ['e4', {side: 'white', kind: 'king'}],
      ['d5', {side: 'black', kind: 'pawn'}]
    ]);

    expect(check.isOn(placed, 'white')).toBe(true);
  });

  test('should not come from a pawn straight ahead', () => {
    const placed: Placement = new Map([
      ['e4', {side: 'white', kind: 'king'}],
      ['e5', {side: 'black', kind: 'pawn'}]
    ]);

    expect(check.isOn(placed, 'white')).toBe(false);
  });

  test('should come from a piece that can’t leave its own king', () => {
    const placed: Placement = new Map([
      ['e1', {side: 'white', kind: 'king'}],
      ['a1', {side: 'white', kind: 'rook'}],
      ['a5', {side: 'black', kind: 'bishop'}],
      ['a8', {side: 'black', kind: 'king'}]
    ]);

    expect(check.isOn(placed, 'white')).toBe(true);
  });
});
