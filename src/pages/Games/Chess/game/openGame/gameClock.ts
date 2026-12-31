import {maybe, Maybe, not, nothing, some} from '@ryandur/sand';
import {timeLengths} from '@components/dates';
import {unions} from '@components/unions';
import {Clock, timeLeft, TimeLeft} from '@components/chess/clock';
import {game, Game} from '@components/chess/game';

export type GameClock = {
  readonly secondsAdded: number;
  readonly left: TimeLeft;
  readonly readAt?: number;
};

const untimedMoveCount = 2;

const hasStarted = ({moves}: Pick<Game, 'moves'>): boolean => moves.length >= untimedMoveCount;

const isRunning = (played: Game): boolean => hasStarted(played) && not(game.hasEnded(played));

const from = (clock?: Clock, left?: TimeLeft): Maybe<GameClock> => maybe(clock)
  .mBind(chosen => unions.someCaseOf(chosen, {
    wholeGame: (whole): GameClock =>
      ({secondsAdded: whole.secondsAdded, left: maybe(left).orElse(timeLeft.atFirst(whole))})
  }));

const nextSecondMilliseconds = ({left}: GameClock, played: Game): Maybe<number> => {
  const milliseconds = left[game.turn(played)];
  return isRunning(played) && milliseconds > 0
    ? some(milliseconds % timeLengths.millisecondsInSecond || timeLengths.millisecondsInSecond)
    : nothing();
};

const readAgain = (clock: GameClock, played: Game, at: number): GameClock => maybe(clock.readAt)
  .map((before): GameClock => ({
    ...clock,
    left: isRunning(played) ? timeLeft.spent(clock.left, game.turn(played), Math.max(0, at - before)) : clock.left,
    readAt: at
  }))
  .orElse(clock);

const afterMove = (clock: GameClock, before: Game): GameClock => hasStarted(before)
  ? {...clock, left: timeLeft.added(clock.left, game.turn(before), clock.secondsAdded)}
  : clock;

const hasRunOut = ({left}: GameClock, played: Game): boolean => isRunning(played) && left[game.turn(played)] === 0;

export const gameClock = {from, hasStarted, isRunning, nextSecondMilliseconds, readAgain, afterMove, hasRunOut};
