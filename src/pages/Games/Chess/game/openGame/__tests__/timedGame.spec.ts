import {success} from '@ryandur/sand';
import {game, gameChange, gameReading} from '@components/chess/game';
import {oneMinute} from '../__test_support/oneMinute';
import {timedOpenGame} from '../__test_support/timedOpenGame';
import {openGameChange} from '../openGameChange';
import {openGameStore} from '../openGameStore';

describe('an open game on the clock', () => {
  test('should hold both clocks still until both sides have moved', () => {
    const {plays, passes, left} = timedOpenGame();

    passes(5000);
    plays('e2', 'e4');
    passes(5000);
    plays('e7', 'e5');

    expect(left()).toEqual({white: oneMinute, black: oneMinute});
  });

  test('should spend the time of the side to move', () => {
    const {open, bothMoveOnce, passes, left} = timedOpenGame();
    bothMoveOnce();

    passes(4000);
    open.dispatch(openGameChange.timePassed({at: 4000}));

    expect(left()).toEqual({white: 56_000, black: oneMinute});
  });

  test('should add the seconds to the clock of the side that moved', () => {
    const {bothMoveOnce, plays, passes, left} = timedOpenGame({secondsAdded: 5});
    bothMoveOnce();

    passes(2000);
    plays('g1', 'f3');

    expect(left()).toEqual({white: 63_000, black: oneMinute});
  });

  test('should add no seconds for the first move of each side', () => {
    const {bothMoveOnce, left} = timedOpenGame({secondsAdded: 5});

    bothMoveOnce();

    expect(left()).toEqual({white: oneMinute, black: oneMinute});
  });

  test('should end the game when the side to move has no time left', () => {
    const {open, bothMoveOnce} = timedOpenGame();
    bothMoveOnce();

    open.dispatch(openGameChange.timePassed({at: oneMinute}));

    expect(gameReading.of(open.state.played).said()).toBe('White ran out of time. Black wins.');
  });

  test('should not play a move pressed after the time is gone', () => {
    const {open, bothMoveOnce, plays, passes} = timedOpenGame();
    bothMoveOnce();

    passes(oneMinute);
    plays('g1', 'f3');

    expect(open.state.played.moves).toHaveLength(2);
  });

  test('should spend the time a player holds a piece before they put it down', () => {
    const {open, bothMoveOnce, passes, left} = timedOpenGame();
    bothMoveOnce();
    open.dispatch(gameChange.pressed({square: 'g1'}));
    passes(3000);

    open.dispatch(gameChange.pressed({square: 'f3'}));

    expect(left()).toEqual({white: 57_000, black: oneMinute});
  });

  test('should not play a move whose time ran out while the piece was held', () => {
    const {open, bothMoveOnce, passes} = timedOpenGame();
    bothMoveOnce();
    open.dispatch(gameChange.pressed({square: 'g1'}));
    passes(oneMinute);

    open.dispatch(gameChange.pressed({square: 'f3'}));

    expect(open.state.played.moves).toHaveLength(2);
  });

  test('should hold the clocks still once the game has ended', () => {
    const {open, bothMoveOnce, left} = timedOpenGame();
    bothMoveOnce();
    open.dispatch(gameChange.drawAgreed());

    open.dispatch(openGameChange.timePassed({at: 9000}));

    expect(left()).toEqual({white: oneMinute, black: oneMinute});
  });

  test('should go on spending the time while the page is hidden', () => {
    const {open, bothMoveOnce, passes, left} = timedOpenGame();
    bothMoveOnce();
    passes(1000);
    open.dispatch(openGameChange.pageHidden({at: 1000}));

    open.dispatch(openGameChange.timePassed({at: 5000}));

    expect(left()).toEqual({white: 55_000, black: oneMinute});
  });

  test('should not spend the time the page was away', () => {
    const {open, bothMoveOnce, left} = timedOpenGame();
    bothMoveOnce();
    open.dispatch(openGameChange.exited({at: 1000}));

    open.dispatch(openGameChange.entered({at: 50_000}));
    open.dispatch(openGameChange.timePassed({at: 52_000}));

    expect(left()).toEqual({white: 57_000, black: oneMinute});
  });

  test('should spend the time since it was opened when the page was never left', () => {
    const {open, bothMoveOnce, left} = timedOpenGame();
    bothMoveOnce();

    open.dispatch(openGameChange.entered({at: 800}));
    open.dispatch(openGameChange.timePassed({at: 1000}));

    expect(left()).toEqual({white: 59_000, black: oneMinute});
  });

  test('should take the time another tab kept', () => {
    const {open, bothMoveOnce, left} = timedOpenGame();
    bothMoveOnce();

    open.dispatch(openGameChange.timeTold({left: {white: 30_000, black: 40_000}, at: 0}));

    expect(left()).toEqual({white: 30_000, black: 40_000});
  });
});

describe('an open game on Lichess’s clock', () => {
  test('should wait for Lichess to end the game when the time is gone', () => {
    const open = openGameStore({
      opened: game.comeBackTo({
        moves: [{from: 'e2', to: 'e4'}, {from: 'e7', to: 'e5'}], decider: 'server'
      }),
      isKept: true,
      now: () => 0,
      keep: () => success(undefined),
      clock: {secondsAdded: 0, left: {white: 1000, black: 1000}}
    });
    open.dispatch(openGameChange.entered({at: 0}));

    open.dispatch(openGameChange.timePassed({at: 5000}));

    expect(gameReading.of(open.state.played).hasEnded()).toBe(false);
  });
});
