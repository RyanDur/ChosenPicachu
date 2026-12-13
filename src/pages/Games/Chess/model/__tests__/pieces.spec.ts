import {pieces} from '../pieces';

describe('the pieces', () => {
  test('should name a piece by its side and kind', () => {
    expect(pieces.named({side: 'white', kind: 'knight'})).toBe('white knight');
  });

  test('should draw a pawn in its text form, never as the emoji pawn', () => {
    expect(pieces.glyphOf('pawn')).toBe('♟\uFE0E');
  });
});
