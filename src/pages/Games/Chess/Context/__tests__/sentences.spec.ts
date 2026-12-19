import {sentences} from '../sentences';

describe('a sentence another one follows', () => {
  test('should end in a full stop', () => {
    expect(sentences.ended('Black to move')).toBe('Black to move.');
  });

  test('should keep the full stop it has', () => {
    expect(sentences.ended('White wins.')).toBe('White wins.');
  });

  test('should stay empty when there are no words', () => {
    expect(sentences.ended('')).toBe('');
  });
});
