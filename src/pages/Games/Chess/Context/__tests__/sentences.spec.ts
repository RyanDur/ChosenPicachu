import {sentences} from '../sentences';

describe('two sentences heard together', () => {
  test('should put a period after a first one that has none', () => {
    expect(sentences.joined('Black to move', 'This game is not kept.')).toBe('Black to move. This game is not kept.');
  });

  test('should add no period after a first one that has its own', () => {
    expect(sentences.joined('White wins.', 'This game is not kept.')).toBe('White wins. This game is not kept.');
  });

  test('should be only the second when there is no first', () => {
    expect(sentences.joined('', 'This game is not kept.')).toBe('This game is not kept.');
  });

  test('should be only the first when there is no second', () => {
    expect(sentences.joined('Black to move', '')).toBe('Black to move');
  });
});
