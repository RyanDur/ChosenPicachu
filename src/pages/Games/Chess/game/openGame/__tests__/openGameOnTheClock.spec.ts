import {has, success} from '@ryandur/sand';
import {store} from '@components/store';
import {TimeLeft} from '@components/chess/clock';
import {Square} from '@components/chess';
import {game, gameChange, gameReading} from '@components/chess/game';
import {openGame} from '../openGame';
import {openGameChange} from '../openGameChange';

const oneMinute = 60_000;

type KeptClock = {readonly moves: number; readonly timeLeft?: TimeLeft};

const keptWith = (moves: number, timeLeft?: TimeLeft): KeptClock => ({moves, timeLeft});

const opened = ({secondsAdded = 0, left = {white: oneMinute, black: oneMinute}} = {}) => {
  const time = store<number, number>({slice: {initial: 0, reduce: (now, milliseconds) => now + milliseconds}});
  const written = store<readonly KeptClock[], KeptClock>({slice: {initial: [], reduce: (all, kept) => [...all, kept]}});
  const open = openGame({
    opened: game.start,
    isKept: false,
    clock: {secondsAdded, left},
    now: () => time.state,
    keep: ({moves, timeLeft}) => {
      written.dispatch(keptWith(moves.length, timeLeft));
      return success(undefined);
    }
  });
  const plays = (from: Square, to: Square): void => {
    open.dispatch(gameChange.pressed({square: from}));
    open.dispatch(gameChange.pressed({square: to}));
  };
  open.dispatch(openGameChange.clockResumed({at: time.state}));
  return {
    open,
    plays,
    passes: time.dispatch,
    bothMoveOnce: () => {
      plays('e2', 'e4');
      plays('e7', 'e5');
    },
    left: () => open.state.clock?.left,
    lastKept: () => written.state[written.state.length - 1]
  };
};

describe('an open game on the clock', () => {
  test('should hold both clocks still until both sides have moved', () => {
    const {plays, passes, left} = opened();

    passes(5000);
    plays('e2', 'e4');
    passes(5000);
    plays('e7', 'e5');

    expect(left()).toEqual({white: oneMinute, black: oneMinute});
  });

  test('should spend the time of the side to move', () => {
    const {open, bothMoveOnce, passes, left} = opened();
    bothMoveOnce();

    passes(4000);
    open.dispatch(openGameChange.timePassed({at: 4000}));

    expect(left()).toEqual({white: 56_000, black: oneMinute});
  });

  test('should add the seconds to the clock of the side that moved', () => {
    const {bothMoveOnce, plays, passes, left} = opened({secondsAdded: 5});
    bothMoveOnce();

    passes(2000);
    plays('g1', 'f3');

    expect(left()).toEqual({white: 63_000, black: oneMinute});
  });

  test('should add no seconds for the first move of each side', () => {
    const {bothMoveOnce, left} = opened({secondsAdded: 5});

    bothMoveOnce();

    expect(left()).toEqual({white: oneMinute, black: oneMinute});
  });

  test('should end the game when the side to move has no time left', () => {
    const {open, bothMoveOnce} = opened();
    bothMoveOnce();

    open.dispatch(openGameChange.timePassed({at: oneMinute}));

    expect(gameReading.of(open.state.played).said()).toBe('White ran out of time. Black wins.');
  });

  test('should not play a move pressed after the time is gone', () => {
    const {open, bothMoveOnce, plays, passes} = opened();
    bothMoveOnce();

    passes(oneMinute);
    plays('g1', 'f3');

    expect(open.state.played.moves).toHaveLength(2);
  });

  test('should hold the clocks still once the game has ended', () => {
    const {open, bothMoveOnce, left} = opened();
    bothMoveOnce();
    open.dispatch(gameChange.drawAgreed());

    open.dispatch(openGameChange.timePassed({at: 9000}));

    expect(left()).toEqual({white: oneMinute, black: oneMinute});
  });

  test('should keep the time left with each move', () => {
    const {bothMoveOnce, plays, passes, lastKept} = opened();
    bothMoveOnce();

    passes(4000);
    plays('g1', 'f3');

    expect(lastKept()).toEqual({moves: 3, timeLeft: {white: 56_000, black: oneMinute}});
  });

  test('should keep the time left when the page is left', () => {
    const {open, bothMoveOnce, lastKept} = opened();
    bothMoveOnce();

    open.dispatch(openGameChange.clockPaused({at: 7000}));

    expect(lastKept()).toEqual({moves: 2, timeLeft: {white: 53_000, black: oneMinute}});
  });

  test('should keep nothing when the page is left before a move', () => {
    const {open, lastKept} = opened();

    open.dispatch(openGameChange.clockPaused({at: 7000}));

    expect(has(lastKept())).toBe(false);
  });

  test('should keep the time left when the page is hidden', () => {
    const {open, bothMoveOnce, lastKept} = opened();
    bothMoveOnce();

    open.dispatch(openGameChange.pageHidden({at: 7000}));

    expect(lastKept()).toEqual({moves: 2, timeLeft: {white: 53_000, black: oneMinute}});
  });

  test('should go on spending the time while the page is hidden', () => {
    const {open, bothMoveOnce, passes, left} = opened();
    bothMoveOnce();
    passes(1000);
    open.dispatch(openGameChange.pageHidden({at: 1000}));

    open.dispatch(openGameChange.timePassed({at: 5000}));

    expect(left()).toEqual({white: 55_000, black: oneMinute});
  });

  test('should spend the time once when the page is hidden and then left', () => {
    const {open, bothMoveOnce, passes, lastKept} = opened();
    bothMoveOnce();
    passes(4000);
    open.dispatch(openGameChange.pageHidden({at: 4000}));

    open.dispatch(openGameChange.clockPaused({at: 7000}));

    expect(lastKept()).toEqual({moves: 2, timeLeft: {white: 53_000, black: oneMinute}});
  });

  test('should keep nothing when the page is hidden before a move', () => {
    const {open, lastKept} = opened();

    open.dispatch(openGameChange.pageHidden({at: 7000}));

    expect(has(lastKept())).toBe(false);
  });

  test('should not spend the time the page was away', () => {
    const {open, bothMoveOnce, left} = opened();
    bothMoveOnce();
    open.dispatch(openGameChange.clockPaused({at: 1000}));

    open.dispatch(openGameChange.clockResumed({at: 50_000}));
    open.dispatch(openGameChange.timePassed({at: 52_000}));

    expect(left()).toEqual({white: 57_000, black: oneMinute});
  });

  test('should spend the time since it was opened when the page was never left', () => {
    const {open, bothMoveOnce, left} = opened();
    bothMoveOnce();

    open.dispatch(openGameChange.clockResumed({at: 800}));
    open.dispatch(openGameChange.timePassed({at: 1000}));

    expect(left()).toEqual({white: 59_000, black: oneMinute});
  });

  test('should not say the last move again when another tab only keeps its time', () => {
    const {open, bothMoveOnce} = opened();
    bothMoveOnce();
    const {lastHappening, moves} = open.state.played;

    open.dispatch(gameChange.playedElsewhere({record: {moves: [...moves]}}));

    expect(open.state.played.lastHappening).toBe(lastHappening);
  });

  test('should take the time another tab kept', () => {
    const {open, bothMoveOnce, left} = opened();
    bothMoveOnce();

    open.dispatch(openGameChange.timeTold({left: {white: 30_000, black: 40_000}, at: 0}));

    expect(left()).toEqual({white: 30_000, black: 40_000});
  });
});

describe('an open game on Lichess’s clock', () => {
  test('should wait for Lichess to end the game when the time is gone', () => {
    const open = openGame({
      opened: game.comeBackTo({
        moves: [{from: 'e2', to: 'e4'}, {from: 'e7', to: 'e5'}], judge: 'server'
      }),
      isKept: true,
      keep: () => success(undefined),
      clock: {secondsAdded: 0, left: {white: 1000, black: 1000}}
    });
    open.dispatch(openGameChange.clockResumed({at: 0}));

    open.dispatch(openGameChange.timePassed({at: 5000}));

    expect(gameReading.of(open.state.played).hasEnded()).toBe(false);
  });

  test('should leave the times to Lichess when the page is hidden', () => {
    const written = store<readonly KeptClock[], KeptClock>({
      slice: {initial: [], reduce: (all, kept) => [...all, kept]}
    });
    const open = openGame({
      opened: game.comeBackTo({
        moves: [{from: 'e2', to: 'e4'}, {from: 'e7', to: 'e5'}], judge: 'server'
      }),
      isKept: true,
      keep: ({moves, timeLeft}) => {
        written.dispatch(keptWith(moves.length, timeLeft));
        return success(undefined);
      },
      clock: {secondsAdded: 0, left: {white: 10_000, black: 10_000}}
    });
    open.dispatch(openGameChange.clockResumed({at: 0}));

    open.dispatch(openGameChange.pageHidden({at: 5000}));

    expect(written.state).toEqual([]);
  });
});
