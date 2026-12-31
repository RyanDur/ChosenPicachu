import {has} from '@ryandur/sand';
import {game} from '@components/chess/game';
import {keptRecords} from '../__test_support/keptRecords';
import {oneMinute} from '../__test_support/oneMinute';
import {timedOpenGame} from '../__test_support/timedOpenGame';
import {openGameChange} from '../openGameChange';
import {openGameStore} from '../openGameStore';

describe('the time kept with an open game', () => {
  test('should keep the time left with each move', () => {
    const {bothMoveOnce, plays, passes, lastKept} = timedOpenGame();
    bothMoveOnce();

    passes(4000);
    plays('g1', 'f3');

    expect(lastKept()).toEqual({moves: 3, timeLeft: {white: 56_000, black: oneMinute}});
  });

  test('should keep the time left when the page is left', () => {
    const {open, bothMoveOnce, lastKept} = timedOpenGame();
    bothMoveOnce();

    open.dispatch(openGameChange.exited({at: 7000}));

    expect(lastKept()).toEqual({moves: 2, timeLeft: {white: 53_000, black: oneMinute}});
  });

  test('should keep nothing when the page is left before a move', () => {
    const {open, lastKept} = timedOpenGame();

    open.dispatch(openGameChange.exited({at: 7000}));

    expect(has(lastKept())).toBe(false);
  });

  test('should keep the time left when the page is hidden', () => {
    const {open, bothMoveOnce, lastKept} = timedOpenGame();
    bothMoveOnce();

    open.dispatch(openGameChange.pageHidden({at: 7000}));

    expect(lastKept()).toEqual({moves: 2, timeLeft: {white: 53_000, black: oneMinute}});
  });

  test('should spend the time once when the page is hidden and then left', () => {
    const {open, bothMoveOnce, passes, lastKept} = timedOpenGame();
    bothMoveOnce();
    passes(4000);
    open.dispatch(openGameChange.pageHidden({at: 4000}));

    open.dispatch(openGameChange.exited({at: 7000}));

    expect(lastKept()).toEqual({moves: 2, timeLeft: {white: 53_000, black: oneMinute}});
  });

  test('should keep nothing when the page is hidden before a move', () => {
    const {open, lastKept} = timedOpenGame();

    open.dispatch(openGameChange.pageHidden({at: 7000}));

    expect(has(lastKept())).toBe(false);
  });
});

describe('the time kept with a game on Lichess’s clock', () => {
  test('should leave the times to Lichess when the page is hidden', () => {
    const kept = keptRecords();
    const open = openGameStore({
      opened: game.comeBackTo({
        moves: [{from: 'e2', to: 'e4'}, {from: 'e7', to: 'e5'}], decider: 'server'
      }),
      isKept: true,
      now: () => 0,
      keep: kept.keep,
      clock: {secondsAdded: 0, left: {white: 10_000, black: 10_000}}
    });
    open.dispatch(openGameChange.entered({at: 0}));

    open.dispatch(openGameChange.pageHidden({at: 5000}));

    expect(kept.times()).toEqual([]);
  });
});
