import {fastestGame} from '../fastestGame';

describe('the fastest game Lichess takes', () => {
  test('should put the seconds Lichess needs in place of those already added', () => {
    expect(fastestGame.insteadOfTooFast({type: 'wholeGame', amount: 2, unit: 'minutes', secondsAdded: 1}).orNull())
      .toEqual({type: 'wholeGame', amount: 2, unit: 'minutes', secondsAdded: 2});
  });

  test('should ask no more of three minutes with none added', () => {
    expect(fastestGame.insteadOfTooFast({type: 'wholeGame', amount: 3, unit: 'minutes', secondsAdded: 0}).orNull())
      .toBeNull();
  });

  test('should ask nothing of days for each move', () => {
    expect(fastestGame.insteadOfTooFast({type: 'eachMove', days: 1}).orNull()).toBeNull();
  });

  test('should ask nothing of a game with no clock', () => {
    expect(fastestGame.insteadOfTooFast().orNull()).toBeNull();
  });
});
