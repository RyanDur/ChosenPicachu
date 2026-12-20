import {maybe, not} from '@ryandur/sand';
import {timeLeft, TimeLeft} from '../clock';
import {game, Game} from '../model';

export type GameClock = {
  readonly secondsAdded: number;
  readonly left: TimeLeft;
  readonly readAt?: number;
};

const movesBeforeTheClocksRun = 2;

const runsAfter = ({moves}: Pick<Game, 'moves'>): boolean => moves.length >= movesBeforeTheClocksRun;

const isRunning = (played: Game): boolean => runsAfter(played) && not(game.hasEnded(played));

const readAgain = (clock: GameClock, played: Game, at: number): GameClock => {
  const milliseconds = maybe(clock.readAt).map(before => Math.max(0, at - before)).orElse(0);
  const left = isRunning(played) ? timeLeft.spent(clock.left, game.turn(played), milliseconds) : clock.left;
  return {...clock, left, readAt: at};
};

const afterAMove = (clock: GameClock, before: Game): GameClock => runsAfter(before)
  ? {...clock, left: timeLeft.added(clock.left, game.turn(before), clock.secondsAdded)}
  : clock;

const hasRunOut = ({left}: GameClock, played: Game): boolean => isRunning(played) && left[game.turn(played)] === 0;

export const gameClock = {isRunning, readAgain, afterAMove, hasRunOut};
