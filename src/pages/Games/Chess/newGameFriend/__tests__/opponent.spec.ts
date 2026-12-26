import {opponent} from '../opponent';

describe('the opponent a new game is against', () => {
  test('should be the computer for one player, even with a friend named', () => {
    expect(opponent.of('1', 'iris')).toBe('computer');
  });

  test('should be someone here for two players with no friend named', () => {
    expect(opponent.of('2', '')).toBe('someoneHere');
  });

  test('should be someone here for two players with a name of only spaces', () => {
    expect(opponent.of('2', '   ')).toBe('someoneHere');
  });

  test('should be the friend for two players with a friend named', () => {
    expect(opponent.of('2', ' iris ')).toBe('friend');
  });
});
