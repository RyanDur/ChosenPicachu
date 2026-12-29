import {lichessGameId} from '../lichessGameId';

describe('telling a Lichess game by its address', () => {
  test('should take eight letters and digits for one', () => {
    expect(lichessGameId.isWrittenLikeOne('Xe0KZgVJ')).toBe(true);
  });

  test('should not take the 32 characters of a game kept here for one', () => {
    expect(lichessGameId.isWrittenLikeOne('0f8fad5bd9cb469fa16570867728950e')).toBe(false);
  });

  test('should not take the 36 characters of an older game kept here for one', () => {
    expect(lichessGameId.isWrittenLikeOne('0f8fad5b-d9cb-469f-a165-70867728950e')).toBe(false);
  });

  test('should not take eight characters for one when they are not all letters and digits', () => {
    expect(lichessGameId.isWrittenLikeOne('Xe0K/gVJ')).toBe(false);
  });
});
