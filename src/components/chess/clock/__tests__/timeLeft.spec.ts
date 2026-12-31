import {WholeGame} from '../clocks';
import {timeLeft} from '../timeLeft';
import {timeLeftText} from '../timeLeftText';

const tenMinutes = {white: 600_000, black: 600_000};

const tenMinuteClock: WholeGame = {type: 'wholeGame', amount: 10, unit: 'minutes', secondsAdded: 0};

describe('the time a side has left', () => {
  test('should start at the whole time for both sides', () => {
    expect(timeLeft.atFirst(tenMinuteClock)).toEqual(tenMinutes);
  });

  test('should go down for the side that spends it, and hold still for the other', () => {
    expect(timeLeft.spent(tenMinutes, 'white', 4000)).toEqual({white: 596_000, black: 600_000});
  });

  test('should never go below nothing', () => {
    expect(timeLeft.spent(tenMinutes, 'black', 700_000)).toEqual({white: 600_000, black: 0});
  });

  test('should go up by the seconds added for the side that moved', () => {
    expect(timeLeft.added(tenMinutes, 'white', 5)).toEqual({white: 605_000, black: 600_000});
  });
});

describe('a time left, written down', () => {
  test('should say minutes and seconds under an hour', () => {
    expect(timeLeftText.onClock(tenMinuteClock, 'white', {white: 605_000, black: 0})).toBe('10:05');
  });

  test('should keep two figures for the minutes', () => {
    expect(timeLeftText.onClock(tenMinuteClock, 'white', {white: 65_000, black: 0})).toBe('01:05');
  });

  test('should say the hours from an hour up', () => {
    expect(timeLeftText.onClock(tenMinuteClock, 'white', {white: 3_725_000, black: 0})).toBe('1:02:05');
  });

  test('should say a second until all of it has gone', () => {
    expect(timeLeftText.onClock(tenMinuteClock, 'white', {white: 1, black: 0})).toBe('00:01');
  });

  test('should say nothing is left when nothing is', () => {
    expect(timeLeftText.onClock(tenMinuteClock, 'white', {white: 0, black: 0})).toBe('00:00');
  });

  test('should say the days for a move', () => {
    expect(timeLeftText.onClock({type: 'eachMove', days: 2}, 'white')).toBe('2 days');
  });

  test('should say one day for a move', () => {
    expect(timeLeftText.onClock({type: 'eachMove', days: 1}, 'white')).toBe('1 day');
  });
});
