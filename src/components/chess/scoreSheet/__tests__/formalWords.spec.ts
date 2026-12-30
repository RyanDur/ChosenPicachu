import {Placement} from '../../pieces';
import {formally} from '../__test_support/formally';

describe('a move in the formal wording', () => {
  test('should name the file and count the rank from White’s side', () => {
    expect(formally(new Map([['g1', {side: 'white', kind: 'knight'}]]), {from: 'g1', to: 'f3'}))
      .toBe('Knight to King’s Bishop three');
  });

  test('should count the rank from Black’s side when Black moves', () => {
    expect(formally(new Map([['e7', {side: 'black', kind: 'pawn'}]]), {from: 'e7', to: 'e5'}))
      .toBe('Pawn to King four');
  });

  test('should name the piece taken in place of the square', () => {
    const placed: Placement = new Map([
      ['f3', {side: 'white', kind: 'knight'}],
      ['e5', {side: 'black', kind: 'pawn'}]
    ]);

    expect(formally(placed, {from: 'f3', to: 'e5'})).toBe('Knight takes Pawn');
  });

  test('should end with check', () => {
    const placed: Placement = new Map([
      ['a1', {side: 'white', kind: 'rook'}],
      ['e8', {side: 'black', kind: 'king'}]
    ]);

    expect(formally(placed, {from: 'a1', to: 'e1'})).toBe('Rook to King one, check');
  });

  test('should end with checkmate', () => {
    const placed: Placement = new Map([
      ['a1', {side: 'white', kind: 'rook'}],
      ['h8', {side: 'black', kind: 'king'}],
      ['g7', {side: 'black', kind: 'pawn'}],
      ['h7', {side: 'black', kind: 'pawn'}]
    ]);

    expect(formally(placed, {from: 'a1', to: 'a8'})).toBe('Rook to Queen’s Rook eight, checkmate');
  });

  test('should name the King’s side when the king castles there', () => {
    const placed: Placement = new Map([['e1', {side: 'white', kind: 'king'}], ['h1', {side: 'white', kind: 'rook'}]]);

    expect(formally(placed, {from: 'e1', to: 'g1'})).toBe('Castles on the King’s side');
  });

  test('should name the Queen’s side when the king castles there', () => {
    const placed: Placement = new Map([['e8', {side: 'black', kind: 'king'}], ['a8', {side: 'black', kind: 'rook'}]]);

    expect(formally(placed, {from: 'e8', to: 'c8'})).toBe('Castles on the Queen’s side');
  });

  test('should name the piece a pawn becomes', () => {
    expect(formally(new Map([['b7', {side: 'white', kind: 'pawn'}]]), {from: 'b7', to: 'b8', becomes: 'queen'}))
      .toBe('Pawn to Queen’s Knight eight, becoming a Queen');
  });

  test('should count Black’s last row as eight when Black’s pawn reaches it', () => {
    expect(formally(new Map([['b2', {side: 'black', kind: 'pawn'}]]), {from: 'b2', to: 'b1', becomes: 'queen'}))
      .toBe('Pawn to Queen’s Knight eight, becoming a Queen');
  });

  test('should name the piece a pawn becomes after the piece it takes', () => {
    const placed: Placement = new Map([['b7', {side: 'white', kind: 'pawn'}], ['c8', {side: 'black', kind: 'bishop'}]]);

    expect(formally(placed, {from: 'b7', to: 'c8', becomes: 'rook'})).toBe('Pawn takes Bishop, becoming a Rook');
  });

  test('should say that a pawn takes in passing', () => {
    const placed: Placement = new Map([['e5', {side: 'white', kind: 'pawn'}], ['d5', {side: 'black', kind: 'pawn'}]]);

    expect(formally(placed, {from: 'e5', to: 'd6'})).toBe('Pawn takes Pawn in passing');
  });
});
