import {maybe, Maybe, not, nothing, some} from '@ryandur/sand';
import {millisecondsInSecond} from 'date-fns/constants';
import {unions} from '@components/unions';
import {Clock, timeLeft, TimeLeft} from '@components/chess/clock';
import {game, Game} from '@components/chess';

export type GameClock = {
  readonly secondsAdded: number;
  readonly left: TimeLeft;
  readonly readAt?: number;
};

const movesBeforeTheClocksRun = 2;

const runsAfter = ({moves}: Pick<Game, 'moves'>): boolean => moves.length >= movesBeforeTheClocksRun;

const isRunning = (played: Game): boolean => runsAfter(played) && not(game.hasEnded(played));

const from = (clock?: Clock, left?: TimeLeft): Maybe<GameClock> => maybe(clock)
  .mBind(chosen => unions.someCaseOf(chosen, {
    wholeGame: (whole): GameClock =>
      ({secondsAdded: whole.secondsAdded, left: maybe(left).orElse(timeLeft.atFirst(whole))})
  }));

const millisecondsToTheNextSecond = ({left}: GameClock, played: Game): Maybe<number> => {
  const milliseconds = left[game.turn(played)];
  return isRunning(played) && milliseconds > 0
    ? some(milliseconds % millisecondsInSecond || millisecondsInSecond)
    : nothing();
};

const readAgain = (clock: GameClock, played: Game, at: number): GameClock => maybe(clock.readAt)
  .map((before): GameClock => ({
    ...clock,
    left: isRunning(played) ? timeLeft.spent(clock.left, game.turn(played), Math.max(0, at - before)) : clock.left,
    readAt: at
  }))
  .orElse(clock);

const afterAMove = (clock: GameClock, before: Game): GameClock => runsAfter(before)
  ? {...clock, left: timeLeft.added(clock.left, game.turn(before), clock.secondsAdded)}
  : clock;

const hasRunOut = ({left}: GameClock, played: Game): boolean => isRunning(played) && left[game.turn(played)] === 0;

export const gameClock = {from, isRunning, millisecondsToTheNextSecond, readAgain, afterAMove, hasRunOut};
