import {joinedSentences} from '../joinedSentences';

describe('two sentences heard together', () => {
  test('should put a period after a first one that has none', () => {
    expect(joinedSentences.of('Black to move', 'This game is not kept.')).toBe('Black to move. This game is not kept.');
  });

  test('should add no period after a first one that has its own', () => {
    expect(joinedSentences.of('White wins.', 'This game is not kept.')).toBe('White wins. This game is not kept.');
  });

  test('should be only the second when there is no first', () => {
    expect(joinedSentences.of('', 'This game is not kept.')).toBe('This game is not kept.');
  });

  test('should be only the first when there is no second', () => {
    expect(joinedSentences.of('Black to move', '')).toBe('Black to move');
  });
});
