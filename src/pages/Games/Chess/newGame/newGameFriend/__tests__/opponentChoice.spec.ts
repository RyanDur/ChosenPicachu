import {opponentChoice} from '../opponentChoice';

describe('the opponent a new game is against', () => {
  test('should be the computer for one player, even with a friend named', () => {
    expect(opponentChoice.of('1', 'iris')).toBe('computer');
  });

  test('should be someone here for two players with no friend named', () => {
    expect(opponentChoice.of('2', '')).toBe('someoneHere');
  });

  test('should be someone here for two players with a name of only spaces', () => {
    expect(opponentChoice.of('2', '   ')).toBe('someoneHere');
  });

  test('should be the friend for two players with a friend named', () => {
    expect(opponentChoice.of('2', ' iris ')).toBe('friend');
  });
});
