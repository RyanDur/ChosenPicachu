import {pieces} from '../pieces';

describe('the pieces', () => {
  test('should name a piece by its side and kind', () => {
    expect(pieces.named({side: 'white', kind: 'knight'})).toBe('white knight');
  });
});
